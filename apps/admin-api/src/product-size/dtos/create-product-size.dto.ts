import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductSizeDto {
  @ApiProperty({ example: 'Small' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'S' })
  @IsString()
  @IsNotEmpty()
  abbreviation: string;
}
