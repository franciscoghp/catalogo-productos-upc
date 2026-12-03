import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../database/entities/category.entity';
import { Subcategory } from '../database/entities/subcategory.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categories: Repository<Category>,
    @InjectRepository(Subcategory)
    private readonly subcategories: Repository<Subcategory>,
  ) {}

  findAll(): Promise<Category[]> {
    return this.categories.find({ order: { name: 'ASC' } });
  }

  async findSubcategories(categoryCode: string): Promise<Subcategory[]> {
    const code = categoryCode.toUpperCase();
    if (!(await this.categories.existsBy({ code }))) {
      throw new NotFoundException(`No existe la categoría ${code}`);
    }
    return this.subcategories.find({
      where: { categoryCode: code },
      order: { name: 'ASC' },
    });
  }
}
