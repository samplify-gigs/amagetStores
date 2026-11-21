import {
  IsString,
  IsNumber,
  IsNotEmpty,
  Min,
  ValidateNested,
  IsInt,
} from 'class-validator';

import { Type } from 'class-transformer';

class DeliveryLocationDto {
  @IsString()
  @IsNotEmpty()
  address!: string;

  @IsString()
  @IsNotEmpty()
  id!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  state_id!: number;
}

class DeliveryDto {
  @IsString()
  @IsNotEmpty()
  description!: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  fee!: number;

  @IsString()
  @IsNotEmpty()
  id!: string;

  @IsString()
  @IsNotEmpty()
  label!: string;

  @ValidateNested()
  @Type(() => DeliveryLocationDto)
  location!: DeliveryLocationDto;
}

export class CreateOrderDto {
  @ValidateNested()
  @Type(() => DeliveryDto)
  delivery!: DeliveryDto;

  @IsString()
  paymentMethod!: string;
}
