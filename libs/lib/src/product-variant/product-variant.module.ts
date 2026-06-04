import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductVariant, ProductVariantSchema } from './schemas/product-variant.schema';
import { ProductSize, ProductSizeSchema } from './schemas/product-size.schema';
import { ProductVariantService } from './product-variant.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ProductVariant.name, schema: ProductVariantSchema },
      { name: ProductSize.name, schema: ProductSizeSchema },
    ]),
  ],
  providers: [ProductVariantService],
  exports: [ProductVariantService],
})
export class ProductVariantModule {}
