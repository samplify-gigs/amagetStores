import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsPositive,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class CartItemDTO {
  @IsNotEmpty()
  @IsPositive()
  @IsInt()
  productId!: number;

  @IsNotEmpty()
  @IsPositive()
  @IsInt()
  quantity!: number;
}

export class CreateCartDTO {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CartItemDTO)
  items!: CartItemDTO[];
}
