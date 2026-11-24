import { Transform, Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateOrderDto {
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'delivery_Fee must be a valid amount' },
  )
  @Min(0, { message: 'delivery_Fee cannot be negative' })
  delivery_Fee!: number;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'delivery_Label is required' })
  @MaxLength(100)
  delivery_Label!: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'delievery_Address is required' })
  @MaxLength(255)
  delievery_Address!: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'location_Id is required' })
  location_Id!: string;

  @IsPositive({ message: 'total must be greater than 0' })
  @IsNotEmpty({ message: 'state_Id is required' })
  state_Id!: number;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'paymentMethod is required' })
  @MaxLength(50)
  paymentMethod!: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'total must be a valid amount' },
  )
  @IsPositive({ message: 'total must be greater than 0' })
  @Max(100_000_000)
  total!: number;
}
