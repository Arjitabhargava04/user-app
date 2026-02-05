import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  NotFoundException,
  Patch,
  BadRequestException,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { OrdersService } from '../services/orders.service';
import { CreateOrderDto } from '../dtos/orders/create-order.dto';
import { UpdateOrderDto } from '../dtos/orders/update-order.dto';
import { PatientOrdersQueryDto } from '../dtos/orders/patient-orders-query.dto';
import { Order } from '../entities/order.entity';
import { ProductList } from '../entities/product-list.entity';
import { OrderResponse, PaginatedOrderResponse } from '../types/order-responses';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) { }

  /* ---------- CREATE ORDER ---------- */
  @Post()
  @UseInterceptors(FileInterceptor('image'))
  async createOrder(@Body() dto: CreateOrderDto): Promise<Order> {
    return this.ordersService.createOrder(dto);
  }

  /* ---------- UPDATE ORDER ---------- */
  @Patch(':orderId')
  @UseInterceptors(FileInterceptor('image'))
  async updateOrder(
    @Param('orderId', ParseUUIDPipe) orderId: string,
    @Body() dto: UpdateOrderDto,
  ): Promise<Order> {
    return this.ordersService.updateOrder(orderId, dto);
  }

  /* ---------- PRODUCT LIST ---------- */
  @Get('product-list')
  async getProductList(): Promise<Partial<ProductList>[]> {
    return this.ordersService.getProductList();
  }

  /* ---------- PRODUCT TYPE ---------- */
  @Get('product-type')
  async getProductType(
    @Query('listName') listName: string,
  ): Promise<{ product_id: string; product_name: string }[]> {
    if (!listName) {
      throw new BadRequestException('listName is required');
    }

    return this.ordersService.getProductTypesByListName(listName);
  }

  /* ---------- PRODUCT IMAGE ---------- */
  @Get('product-image')
  async getProductImage(
    @Query('listName') listName: string,
    @Query('typeName') typeName: string,
  ): Promise<string | null> {
    if (!listName || !typeName) {
      throw new BadRequestException(
        'listName and typeName are required',
      );
    }

    return this.ordersService.getProductImage(listName, typeName);
  }

  /* ---------- ORDERS BY PATIENT ---------- */
  @Get('patient/:patientId')
  async getOrdersByPatientId(
    @Param('patientId', ParseUUIDPipe) patientId: string,
    @Query() query: PatientOrdersQueryDto,
  ): Promise<PaginatedOrderResponse> {
    return this.ordersService.getOrdersByPatientId(
      patientId,
      query.page,
      query.limit,
    );
  }

  /* ---------- ORDER BY ID (KEEP LAST) ---------- */
  @Get(':orderId')
  async getOrderById(
    @Param('orderId', ParseUUIDPipe) orderId: string,
  ): Promise<OrderResponse> {
    const order = await this.ordersService.getOrderById(orderId);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }
}
