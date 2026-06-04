import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { UserModule } from './user/user.module';
import { AuthModule } from 'y/lib/auth/auth.module';
import { UserProductModule } from './product/product.module';
import { AddressModule } from './address/address.module';
import { UserOrderModule } from './order/order.module';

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
    UserModule,
    AuthModule,
    UserProductModule,
    AddressModule,
    UserOrderModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
