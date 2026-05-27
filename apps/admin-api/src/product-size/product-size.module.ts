import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from 'y/lib/auth/auth.module';
import { ProductSizeController } from './product-size.controller';
import { ProductSizeService } from './product-size.service';
import { ProductSize, ProductSizeSchema } from './schemas/product-size.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ProductSize.name, schema: ProductSizeSchema },
    ]),
    AuthModule,
  ],
  controllers: [ProductSizeController],
  providers: [ProductSizeService],
})
export class ProductSizeModule {}
