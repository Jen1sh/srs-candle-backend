import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'y/lib/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'y/lib/auth/decorators/current-user.decorator';
import { AddressService } from './address.service';
import { CreateAddressDto } from './dtos/create-address.dto';
import { UpdateAddressDto } from './dtos/update-address.dto';
import { Address } from './schemas/address.schema';

@ApiTags('Addresses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('addresses')
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @Post()
  async create(
    @CurrentUser() user: { userId: string },
    @Body() dto: CreateAddressDto,
  ): Promise<Address> {
    return await this.addressService.create(user.userId, dto);
  }

  @Get()
  async findAll(@CurrentUser() user: { userId: string }): Promise<Address[]> {
    return await this.addressService.findAllByUser(user.userId);
  }

  @Get(':id')
  async findOne(
    @CurrentUser() user: { userId: string },
    @Param('id') id: string,
  ): Promise<Address> {
    return await this.addressService.findOne(user.userId, id);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: { userId: string },
    @Param('id') id: string,
    @Body() dto: UpdateAddressDto,
  ): Promise<Address> {
    return await this.addressService.update(user.userId, id, dto);
  }

  @Delete(':id')
  async remove(@CurrentUser() user: { userId: string }, @Param('id') id: string): Promise<void> {
    return await this.addressService.remove(user.userId, id);
  }

  @Patch(':id/default')
  async setDefault(
    @CurrentUser() user: { userId: string },
    @Param('id') id: string,
  ): Promise<Address> {
    return await this.addressService.setDefault(user.userId, id);
  }
}
