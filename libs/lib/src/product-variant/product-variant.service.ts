import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProductVariant } from './schemas/product-variant.schema';
import { CreateProductVariantDto } from './dtos/create-product-variant.dto';
import { UpdateProductVariantDto } from './dtos/update-product-variant.dto';

@Injectable()
export class ProductVariantService {
  constructor(
    @InjectModel(ProductVariant.name)
    private productVariantModel: Model<ProductVariant>,
  ) {}

  async create(dto: CreateProductVariantDto): Promise<ProductVariant> {
    return await this.productVariantModel.create({
      product: dto.productId,
      productSize: dto.productSizeId,
      quantity: dto.quantity,
      price: dto.price,
    });
  }

  async findAll(): Promise<ProductVariant[]> {
    return await this.productVariantModel.find().populate('productSize').exec();
  }

  async findOne(id: string): Promise<ProductVariant> {
    const variant = await this.productVariantModel.findById(id).populate('productSize').exec();
    if (!variant) {
      throw new NotFoundException(`Product variant with ID "${id}" not found`);
    }
    return variant;
  }

  async findByProduct(productId: string): Promise<ProductVariant[]> {
    return await this.productVariantModel
      .find({ product: productId })
      .populate('productSize')
      .exec();
  }

  async update(id: string, dto: UpdateProductVariantDto): Promise<ProductVariant> {
    const updateData: Record<string, unknown> = {};
    if (dto.productId !== undefined) updateData.product = dto.productId;
    if (dto.productSizeId !== undefined) updateData.productSize = dto.productSizeId;
    if (dto.quantity !== undefined) updateData.quantity = dto.quantity;
    if (dto.price !== undefined) updateData.price = dto.price;

    const updated = await this.productVariantModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .populate('productSize')
      .exec();
    if (!updated) {
      throw new NotFoundException(`Product variant with ID "${id}" not found`);
    }
    return updated;
  }

  async remove(id: string): Promise<void> {
    const result = await this.productVariantModel.deleteOne({ _id: id }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Product variant with ID "${id}" not found`);
    }
  }
}
