import { IsString, IsOptional, IsEnum, IsUUID, IsNumber, IsDateString, IsArray } from 'class-validator';
import { OrderPriority } from '../../enums/order-priority.enum';
import { OrderStatus } from '../../enums/order-status.enum';

export class CreateOrderDto {
    @IsUUID()
    patient_id: string;

    @IsNumber()
    @IsOptional()
    address_id?: number | null;

    @IsUUID()
    @IsOptional()
    clinic_id?: string | null;

    @IsString()
    product_list: string;

    @IsString()
    product_type: string;

    @IsString()
    shade: string;

    @IsArray()
    tooth_numbers: number[];

    @IsEnum(OrderPriority)
    priority: OrderPriority;

    @IsOptional()
    @IsEnum(OrderStatus)
    status: OrderStatus;

    @IsDateString()
    order_date: string;

    @IsDateString()
    expected_delivery: string;

    @IsString()
    @IsOptional()
    design_notes?: string;

    @IsOptional()
    image?: any; // Handled via file upload typically
}
