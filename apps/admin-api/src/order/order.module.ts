import { Module } from '@nestjs/common';
import { AuthModule } from 'y/lib/auth/auth.module';
import { OrderModule } from 'y/lib/order/order.module';
import { OrderController } from './order.controller';

@Module({
  imports: [OrderModule, AuthModule],
  controllers: [OrderController],
})
export class AdminOrderModule {}
