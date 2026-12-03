import { Controller, Get, Param } from '@nestjs/common';
import { ProductIdPipe } from './product-id.pipe';
import { ProductView } from './product.view';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll(): Promise<ProductView[]> {
    return this.productsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ProductIdPipe) id: number): Promise<ProductView> {
    return this.productsService.findOne(id);
  }
}
