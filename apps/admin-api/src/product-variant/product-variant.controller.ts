import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'y/lib/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'y/lib/auth/guards/roles.guard';
import { Roles } from 'y/lib/auth/decorators/roles.decorator';
import { ProductVariantService } from 'y/lib/product-variant/product-variant.service';
import { CreateProductVariantDto } from 'y/lib/product-variant/dtos/create-product-variant.dto';
import { UpdateProductVariantDto } from 'y/lib/product-variant/dtos/update-product-variant.dto';
import { ProductVariant } from 'y/lib/product-variant/schemas/product-variant.schema';

@ApiTags('Product Variants')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('product-variants')
export class ProductVariantController {
  constructor(private readonly productVariantService: ProductVariantService) {}

  @Post()
  async create(@Body() dto: CreateProductVariantDto): Promise<ProductVariant> {
    return await this.productVariantService.create(dto);
  }

  @Get()
  async findAll(): Promise<ProductVariant[]> {
    return await this.productVariantService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ProductVariant> {
    return await this.productVariantService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProductVariantDto,
  ): Promise<ProductVariant> {
    return await this.productVariantService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return await this.productVariantService.remove(id);
  }
}
