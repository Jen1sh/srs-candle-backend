import { Module } from '@nestjs/common';
import { ProductModule } from 'y/lib/product/product.module';
import { ProductController } from './product.controller';

@Module({
  imports: [ProductModule],
  controllers: [ProductController],
})
export class UserProductModule {}
