import { Module } from '@nestjs/common';
import { AuthModule } from 'y/lib/auth/auth.module';
import { ProductVariantModule } from 'y/lib/product-variant/product-variant.module';
import { ProductVariantController } from './product-variant.controller';

@Module({
  imports: [ProductVariantModule, AuthModule],
  controllers: [ProductVariantController],
})
export class AdminProductVariantModule {}
