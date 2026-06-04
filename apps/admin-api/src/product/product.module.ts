import { Module } from '@nestjs/common';
import { AuthModule } from 'y/lib/auth/auth.module';
import { ProductModule } from 'y/lib/product/product.module';
import { ProductController } from './product.controller';

@Module({
  imports: [ProductModule, AuthModule],
  controllers: [ProductController],
})
export class AdminProductModule {}
