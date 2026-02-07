import { IsString, IsEmail, IsOptional, IsEnum, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { PractitionerType } from '../../entities/user.entity';

export class CreateAddressDto {
    @IsString()
    @IsOptional()
    house_no?: string;

    @IsString()
    @IsOptional()
    street?: string;

    @IsString()
    city: string;

    @IsString()
    state: string;

    @IsString()
    country: string;

    @IsString()
    @IsOptional()
    countryCode?: string;

    @IsString()
    @IsOptional()
    zipCode?: string;

    @IsString()
    @IsOptional()
    address_type?: string;
}

export class CreateUserDto {
    @IsString()
    firstName: string;

    @IsString()
    @IsOptional()
    middleName?: string;

    @IsString()
    lastName: string;

    @IsEmail()
    email: string;

    @IsString()
    @IsOptional()
    phoneNumber?: string;

    @IsString()
    gender: string;

    @IsEnum(PractitionerType)
    practitionerType: PractitionerType;

    @IsString()
    @IsOptional()
    specialization?: string;

    @IsString()
    @IsOptional()
    password?: string; // Optional because we generate it if missing, but typically required? Service logic says it generates.

    @IsOptional()
    @ValidateNested()
    @Type(() => CreateAddressDto)
    address?: CreateAddressDto;

    @IsString()
    @IsOptional()
    tenantId?: string;
}
