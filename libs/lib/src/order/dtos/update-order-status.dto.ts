import { IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderStatus } from '../enums/order.enum';

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: OrderStatus, example: 'shipped' })
  @IsString()
  @IsNotEmpty()
  status: string;

  @ApiPropertyOptional({ example: 'Package handed to courier' })
  @IsOptional()
  @IsString()
  note?: string;
}
