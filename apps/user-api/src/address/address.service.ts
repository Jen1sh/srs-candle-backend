import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Address } from './schemas/address.schema';
import { CreateAddressDto } from './dtos/create-address.dto';
import { UpdateAddressDto } from './dtos/update-address.dto';

@Injectable()
export class AddressService {
  constructor(@InjectModel(Address.name) private addressModel: Model<Address>) {}

  async create(userId: string, dto: CreateAddressDto): Promise<Address> {
    if (dto.isDefault) {
      await this.unsetDefaultForUser(userId);
    }
    return await this.addressModel.create({
      user: userId,
      ...dto,
    });
  }

  async findAllByUser(userId: string): Promise<Address[]> {
    return await this.addressModel.find({ user: userId }).exec();
  }

  async findOne(userId: string, id: string): Promise<Address> {
    const address = await this.addressModel.findById(id).exec();
    if (!address) {
      throw new NotFoundException(`Address with ID "${id}" not found`);
    }
    if (address.user.toString() !== userId) {
      throw new ForbiddenException('Access denied');
    }
    return address;
  }

  async update(userId: string, id: string, dto: UpdateAddressDto): Promise<Address> {
    await this.findOne(userId, id);

    if (dto.isDefault) {
      await this.unsetDefaultForUser(userId);
    }

    const updated = await this.addressModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    return updated!;
  }

  async remove(userId: string, id: string): Promise<void> {
    const address = await this.findOne(userId, id);
    await this.addressModel.deleteOne({ _id: address._id }).exec();
  }

  async setDefault(userId: string, id: string): Promise<Address> {
    await this.findOne(userId, id);
    await this.unsetDefaultForUser(userId);
    const updated = await this.addressModel
      .findByIdAndUpdate(id, { isDefault: true }, { new: true })
      .exec();
    return updated!;
  }

  private async unsetDefaultForUser(userId: string): Promise<void> {
    await this.addressModel
      .updateMany({ user: userId, isDefault: true }, { isDefault: false })
      .exec();
  }
}
