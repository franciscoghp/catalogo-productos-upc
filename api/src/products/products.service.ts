import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, QueryFailedError, Repository } from 'typeorm';
import { Product } from '../database/entities/product.entity';
import { Subcategory } from '../database/entities/subcategory.entity';
import { SaveProductDto } from './dto/save-product.dto';
import { formatUpc, ProductView, toProductView } from './product.view';

const UNIQUE_VIOLATION = '23505';

/** La API trabaja con precisión de segundos. */
const currentSecond = (): Date =>
  new Date(Math.floor(Date.now() / 1000) * 1000);

const RELATIONS: FindOptionsRelations<Product> = {
  subcategory: { category: true },
};

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,
    @InjectRepository(Subcategory)
    private readonly subcategories: Repository<Subcategory>,
  ) {}

  /** El enunciado pide ver todo el catálogo: no se pagina. */
  async findAll(): Promise<ProductView[]> {
    const products = await this.products.find({
      relations: RELATIONS,
      order: { id: 'ASC' },
    });
    return products.map(toProductView);
  }

  async findOne(id: number): Promise<ProductView> {
    const product = await this.products.findOne({
      where: { id },
      relations: RELATIONS,
    });
    if (!product) throw this.notFound(id);
    return toProductView(product);
  }

  /** Autores y fechas los asigna el servidor, no el cliente. */
  async create(dto: SaveProductDto, username: string): Promise<ProductView> {
    await this.assertClassification(dto);
    await this.assertUpcAvailable(dto.upcCode);

    const now = currentSecond();
    const result = await this.handlingDuplicates(dto.upcCode, () =>
      this.products.insert({
        upcCode: dto.upcCode,
        upcDescription: dto.upcDescription ?? '',
        categoryCode: dto.categoryCode,
        subCategoryCode: dto.subCategoryCode,
        dateAdded: now,
        updatedDate: now,
        addedBy: username,
        modifiedBy: username,
        observations: [],
      }),
    );
    return this.findOne(result.identifiers[0].id as number);
  }

  /** Una edición válida resuelve las observaciones que dejó la carga. */
  async update(
    id: number,
    dto: SaveProductDto,
    username: string,
  ): Promise<ProductView> {
    if (!(await this.products.existsBy({ id }))) throw this.notFound(id);
    await this.assertClassification(dto);
    await this.assertUpcAvailable(dto.upcCode, id);

    await this.handlingDuplicates(dto.upcCode, () =>
      this.products.update(id, {
        upcCode: dto.upcCode,
        // Si no llega la descripción se conserva la actual
        ...(typeof dto.upcDescription === 'string'
          ? { upcDescription: dto.upcDescription }
          : {}),
        categoryCode: dto.categoryCode,
        subCategoryCode: dto.subCategoryCode,
        updatedDate: currentSecond(),
        modifiedBy: username,
        observations: [],
      }),
    );
    return this.findOne(id);
  }

  async remove(id: number): Promise<{ message: string }> {
    const { affected } = await this.products.delete(id);
    if (!affected) throw this.notFound(id);
    return { message: `Producto ${id} eliminado` };
  }

  private async assertClassification({
    categoryCode,
    subCategoryCode,
  }: SaveProductDto): Promise<void> {
    const belongs = await this.subcategories.existsBy({
      code: subCategoryCode,
      categoryCode,
    });
    if (!belongs) {
      throw new BadRequestException(
        `La subcategoría ${subCategoryCode} no pertenece a la categoría ${categoryCode}`,
      );
    }
  }

  private async assertUpcAvailable(
    upcCode: string,
    ownId?: number,
  ): Promise<void> {
    const owner = await this.products.findOneBy({ upcCode });
    if (owner && owner.id !== ownId) {
      throw new ConflictException(
        `El UPC ${formatUpc(upcCode)} ya existe (producto ${owner.id})`,
      );
    }
  }

  /** La restricción única cubre dos peticiones simultáneas con el mismo UPC. */
  private async handlingDuplicates<T>(
    upcCode: string,
    write: () => Promise<T>,
  ): Promise<T> {
    try {
      return await write();
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === UNIQUE_VIOLATION
      ) {
        throw new ConflictException(`El UPC ${upcCode} ya existe`);
      }
      throw error;
    }
  }

  private notFound(id: number): NotFoundException {
    return new NotFoundException(`No existe un producto con id ${id}`);
  }
}
