import { Controller, Get, Param } from '@nestjs/common';
import { Category } from '../database/entities/category.entity';
import { Subcategory } from '../database/entities/subcategory.entity';
import { CategoriesService } from './categories.service';

/** Solo lectura: sirve para llenar las listas del formulario. */
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  findAll(): Promise<Category[]> {
    return this.categoriesService.findAll();
  }

  @Get(':categoryCode/subcategories')
  findSubcategories(
    @Param('categoryCode') categoryCode: string,
  ): Promise<Subcategory[]> {
    return this.categoriesService.findSubcategories(categoryCode);
  }
}
