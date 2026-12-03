import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  ValidationPipe,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Product } from '../database/entities/product.entity';
import { Subcategory } from '../database/entities/subcategory.entity';
import { SaveProductDto } from './dto/save-product.dto';
import { ProductsService } from './products.service';

const valid: SaveProductDto = {
  upcCode: '012345678905',
  categoryCode: 'LAC',
  subCategoryCode: 'LAC-LEC',
};

const stored = {
  id: 1,
  upcCode: '12345678905',
  categoryCode: 'LAC',
  subCategoryCode: 'LAC-LEC',
  subcategory: { name: 'Leches', category: { name: 'Lácteos' } },
  dateAdded: null,
  updatedDate: null,
  observations: [],
} as unknown as Product;

function setup({ upcOwner = null as Product | null, belongs = true } = {}) {
  const products = {
    findOneBy: jest.fn().mockResolvedValue(upcOwner),
    findOne: jest.fn().mockResolvedValue(stored),
    existsBy: jest.fn().mockResolvedValue(true),
    insert: jest.fn().mockResolvedValue({ identifiers: [{ id: 1 }] }),
    update: jest.fn().mockResolvedValue({ affected: 1 }),
    delete: jest.fn().mockResolvedValue({ affected: 1 }),
  };
  const subcategories = { existsBy: jest.fn().mockResolvedValue(belongs) };
  const service = new ProductsService(
    products as unknown as Repository<Product>,
    subcategories as unknown as Repository<Subcategory>,
  );
  return { service, products };
}

describe('campos obligatorios', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    transform: true,
    stopAtFirstError: true,
  });
  const validate = (body: object) =>
    pipe.transform(body, {
      type: 'body',
      metatype: SaveProductDto,
    }) as Promise<SaveProductDto>;

  it.each(['upcCode', 'categoryCode', 'subCategoryCode'] as const)(
    'rechaza el producto sin %s e indica el campo',
    async (field) => {
      const error = await validate({ ...valid, [field]: '' }).catch(
        (e: BadRequestException) => e,
      );
      expect((error as BadRequestException).getResponse()).toMatchObject({
        message: [`${field} es obligatorio`],
      });
    },
  );

  it.each(['12345', '0123456789056', 'abcdefghijkl'])(
    'rechaza el UPC %p',
    async (upcCode) => {
      await expect(validate({ ...valid, upcCode })).rejects.toThrow(
        BadRequestException,
      );
    },
  );

  it('descarta el token y los campos de auditoría del cliente', async () => {
    const dto = await validate({
      ...valid,
      token: 'x',
      addedBy: 'otra.persona',
      dateAdded: '2020-01-01T00:00:00Z',
    });
    expect(dto).toEqual(valid);
  });
});

describe('ProductsService', () => {
  it('asigna autor y fechas desde el servidor', async () => {
    const { service, products } = setup();
    await service.create(valid, 'admin@prueba.local');

    expect(products.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        addedBy: 'admin@prueba.local',
        modifiedBy: 'admin@prueba.local',
        dateAdded: expect.any(Date) as Date,
      }),
    );
  });

  it('no crea un UPC repetido', async () => {
    const { service, products } = setup({ upcOwner: stored });

    await expect(service.create(valid, 'a')).rejects.toThrow(ConflictException);
    expect(products.insert).not.toHaveBeenCalled();
  });

  it('permite editar un producto conservando su UPC', async () => {
    const { service, products } = setup({ upcOwner: stored });
    await service.update(1, valid, 'a');

    expect(products.update).toHaveBeenCalled();
  });

  it('rechaza una subcategoría de otra categoría', async () => {
    const { service } = setup({ belongs: false });

    await expect(service.create(valid, 'a')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('responde 404 al editar un producto inexistente', async () => {
    const { service, products } = setup();
    products.existsBy.mockResolvedValue(false);

    await expect(service.update(9, valid, 'a')).rejects.toThrow(
      NotFoundException,
    );
  });
});

describe('eliminación', () => {
  it('responde 404 si el producto no existe', async () => {
    const { service, products } = setup();
    products.delete.mockResolvedValue({ affected: 0 });

    await expect(service.remove(9)).rejects.toThrow(NotFoundException);
  });
});
