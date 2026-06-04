import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from 'y/lib/auth/auth.module';
import { AddressController } from './address.controller';
import { AddressService } from './address.service';
import { Address, AddressSchema } from './schemas/address.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Address.name, schema: AddressSchema }]), AuthModule],
  controllers: [AddressController],
  providers: [AddressService],
})
export class AddressModule {}
