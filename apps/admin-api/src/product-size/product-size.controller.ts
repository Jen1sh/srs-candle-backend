import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'y/lib/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'y/lib/auth/guards/roles.guard';
import { Roles } from 'y/lib/auth/decorators/roles.decorator';
import { ProductSizeService } from './product-size.service';
import { CreateProductSizeDto } from './dtos/create-product-size.dto';
import { UpdateProductSizeDto } from './dtos/update-product-size.dto';
import { ProductSize } from './schemas/product-size.schema';

@ApiTags('Product Sizes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('product-sizes')
export class ProductSizeController {
  constructor(private readonly productSizeService: ProductSizeService) {}

  @Post()
  async create(@Body() dto: CreateProductSizeDto): Promise<ProductSize> {
    return await this.productSizeService.create(dto);
  }

  @Get()
  async findAll(): Promise<ProductSize[]> {
    return await this.productSizeService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ProductSize> {
    return await this.productSizeService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProductSizeDto,
  ): Promise<ProductSize> {
    return await this.productSizeService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return await this.productSizeService.remove(id);
  }
}
