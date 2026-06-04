import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'y/lib/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'y/lib/auth/guards/roles.guard';
import { Roles } from 'y/lib/auth/decorators/roles.decorator';
import { ProductService } from 'y/lib/product/product.service';
import { CreateProductDto } from 'y/lib/product/dtos/create-product.dto';
import { UpdateProductDto } from 'y/lib/product/dtos/update-product.dto';
import { ProductQueryDto } from 'y/lib/product/dtos/product-query.dto';
import { Product } from 'y/lib/product/schemas/product.schema';

@ApiTags('Products')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  async create(@Body() dto: CreateProductDto): Promise<Product> {
    return await this.productService.create(dto);
  }

  @Get()
  async findAll(
    @Query() query: ProductQueryDto,
  ): Promise<{
    data: Product[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return await this.productService.findAll(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Product> {
    return await this.productService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
  ): Promise<Product> {
    return await this.productService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return await this.productService.remove(id);
  }
}
