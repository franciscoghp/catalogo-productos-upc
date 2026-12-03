import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, Repository } from 'typeorm';
import { Product } from '../database/entities/product.entity';
import { ProductView, toProductView } from './product.view';

const RELATIONS: FindOptionsRelations<Product> = {
  subcategory: { category: true },
};

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,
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

  private notFound(id: number): NotFoundException {
    return new NotFoundException(`No existe un producto con id ${id}`);
  }
}
