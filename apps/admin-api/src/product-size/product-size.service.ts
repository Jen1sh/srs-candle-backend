import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProductSize } from './schemas/product-size.schema';
import { CreateProductSizeDto } from './dtos/create-product-size.dto';
import { UpdateProductSizeDto } from './dtos/update-product-size.dto';
import { ValidationException } from 'y/lib/common/exceptions/validation.exception';

@Injectable()
export class ProductSizeService {
  constructor(
    @InjectModel(ProductSize.name)
    private productSizeModel: Model<ProductSize>,
  ) {}

  async create(dto: CreateProductSizeDto): Promise<ProductSize> {
    await this.throwIfDuplicate(dto.name, dto.abbreviation);
    return await this.productSizeModel.create(dto);
  }

  async findAll(): Promise<ProductSize[]> {
    return await this.productSizeModel.find().exec();
  }

  async findOne(id: string): Promise<ProductSize> {
    const productSize = await this.productSizeModel.findById(id).exec();
    if (!productSize) {
      throw new NotFoundException(`Product size with ID "${id}" not found`);
    }
    return productSize;
  }

  async update(id: string, dto: UpdateProductSizeDto): Promise<ProductSize> {
    const existing = await this.productSizeModel.findById(id).exec();
    if (!existing) {
      throw new NotFoundException(`Product size with ID "${id}" not found`);
    }

    const name = dto.name ?? existing.name;
    const abbreviation = dto.abbreviation ?? existing.abbreviation;
    await this.throwIfDuplicate(name, abbreviation, id);

    const updated = await this.productSizeModel
      .findByIdAndUpdate(id, dto, { new: true })
      .exec();
    return updated!;
  }

  async remove(id: string): Promise<void> {
    const result = await this.productSizeModel.deleteOne({ _id: id }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Product size with ID "${id}" not found`);
    }
  }

  private async throwIfDuplicate(
    name: string,
    abbreviation: string,
    excludeId?: string,
  ): Promise<void> {
    const errors: Record<string, string> = {};

    const existing = await this.productSizeModel
      .findOne({
        $or: [{ name }, { abbreviation }],
        ...(excludeId ? { _id: { $ne: excludeId } } : {}),
      })
      .exec();

    if (existing) {
      if (existing.name === name) {
        errors.name = 'Product size with this name already exists';
      }
      if (existing.abbreviation === abbreviation) {
        errors.abbreviation = 'Abbreviation already exists';
      }
    }

    if (Object.keys(errors).length > 0) {
      throw new ValidationException(errors);
    }
  }
}
