import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from 'y/lib/auth/auth.module';
import { AdminApiController } from './admin-api.controller';
import { AdminApiService } from './admin-api.service';
import { ProductSizeModule } from './product-size/product-size.module';
import { AdminProductModule } from './product/product.module';
import { AdminProductVariantModule } from './product-variant/product-variant.module';
import { AdminOrderModule } from './order/order.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI') || 'mongodb://localhost:27017/srs_candle',
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    ProductSizeModule,
    AdminProductModule,
    AdminProductVariantModule,
    AdminOrderModule,
  ],
  controllers: [AdminApiController],
  providers: [AdminApiService],
})
export class AdminApiModule {}
