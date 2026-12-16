import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export const NIGERIAN_STATES = [
  'Abia',
  'Adamawa',
  'Akwa Ibom',
  'Anambra',
  'Bauchi',
  'Bayelsa',
  'Benue',
  'Borno',
  'Cross River',
  'Delta',
  'Ebonyi',
  'Edo',
  'Ekiti',
  'Enugu',
  'Gombe',
  'Imo',
  'Jigawa',
  'Kaduna',
  'Kano',
  'Katsina',
  'Kebbi',
  'Kogi',
  'Kwara',
  'Lagos',
  'Nasarawa',
  'Niger',
  'Ogun',
  'Ondo',
  'Osun',
  'Oyo',
  'Plateau',
  'Rivers',
  'Sokoto',
  'Taraba',
  'Yobe',
  'Zamfara',
] as const;

// trims strings
const Trim = () =>
  Transform(({ value }: { value: string }) =>
    typeof value === 'string' ? value.trim() : value,
  );

// trims, and turns "" into undefined so @IsOptional skips it
const TrimOrUndefined = () =>
  Transform(({ value }: { value: string }) => {
    if (typeof value !== 'string') return value;
    const v = value.trim();
    return v === '' ? undefined : v;
  });

export class CheckoutDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @Trim()
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(254)
  email!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @Length(11, 11, {
    message: 'Phone number must be exactly 11 digits',
  })
  @Matches(/^0[789][01]\d{8}$/, {
    message: 'Enter a valid Nigerian phone number',
  })
  phoneNo!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MinLength(5, { message: 'Please enter a fuller address' })
  @MaxLength(150)
  addressLine1!: string;

  @TrimOrUndefined()
  @IsOptional()
  @IsString()
  @MaxLength(150)
  addressLine2?: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(60)
  city!: string;

  @Trim()
  @IsString()
  @IsIn(NIGERIAN_STATES, { message: 'Select a valid Nigerian state' })
  state!: (typeof NIGERIAN_STATES)[number];

  @TrimOrUndefined()
  @IsOptional()
  @Matches(/^\d{6}$/, { message: 'Postal code must be 6 digits' })
  postalCode?: string;

  @Trim()
  @IsString()
  @IsIn(['Nigeria'], { message: 'Country must be Nigeria' })
  country!: 'Nigeria';
}
