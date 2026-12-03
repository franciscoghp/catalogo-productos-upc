import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { AllowBodyToken } from '../auth/decorators/allow-body-token.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import type { JwtPayload } from '../auth/jwt-payload';
import { UserRole } from '../database/entities/user.entity';
import { SaveProductDto } from './dto/save-product.dto';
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

  @Roles(UserRole.ADMIN)
  @Post()
  create(
    @Body() dto: SaveProductDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<ProductView> {
    return this.productsService.create(dto, user.username);
  }

  @Roles(UserRole.ADMIN)
  @Put(':id')
  update(
    @Param('id', ProductIdPipe) id: number,
    @Body() dto: SaveProductDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<ProductView> {
    return this.productsService.update(id, dto, user.username);
  }

  @Roles(UserRole.ADMIN)
  @Delete(':id')
  remove(@Param('id', ProductIdPipe) id: number): Promise<{ message: string }> {
    return this.productsService.remove(id);
  }

  /**
   * NO RECOMENDADO: un GET no debería modificar datos. Se mantiene porque lo
   * define el enunciado; el front usa DELETE. Exige token y rol admin igual.
   */
  @Roles(UserRole.ADMIN)
  @AllowBodyToken()
  @Get(':id/delete')
  @Header('Cache-Control', 'no-store')
  @Header('Deprecation', 'true')
  removeByGet(
    @Param('id', ProductIdPipe) id: number,
  ): Promise<{ message: string }> {
    return this.productsService.remove(id);
  }
}
