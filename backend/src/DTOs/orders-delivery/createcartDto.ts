import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class CartItemDTO {
  @IsInt()
  @Min(1)
  productId!: number;

  @IsInt({ message: 'Quantity must be a whole number' })
  @Min(1, { message: 'Quantity must be at least 1' })
  @Max(5, { message: 'Quantity cannot be more than 5' })
  quantity!: number;
}

export class CreateCartDTO {
  @IsArray()
  @ArrayMinSize(1, { message: 'Cart cannot be empty' })
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => CartItemDTO)
  items!: CartItemDTO[];
}