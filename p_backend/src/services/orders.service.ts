import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Order } from '../entities/order.entity';
import { ProductList } from '../entities/product-list.entity';
import { ProductType } from '../entities/product-type.entity';

import { CreateOrderDto } from '../dtos/orders/create-order.dto';
import { UpdateOrderDto } from '../dtos/orders/update-order.dto';
import {
  OrderResponse,
  PaginatedOrderResponse,
} from '../types/order-responses';

import { OrderStatus } from '../enums/order-status.enum';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    @InjectRepository(ProductList)
    private readonly productListRepository: Repository<ProductList>,

    @InjectRepository(ProductType)
    private readonly productTypeRepository: Repository<ProductType>,
  ) {}

  /* ================= CREATE ORDER ================= */
  async createOrder(createOrderDto: CreateOrderDto): Promise<Order> {
    const productType = await this.productTypeRepository.findOne({
      where: { product_name: createOrderDto.product_type },
    });

    if (!productType || !productType.product_image) {
      throw new BadRequestException(
        `Image not found for product type: ${createOrderDto.product_type}`,
      );
    }

    const order = this.orderRepository.create({
      patient_id: createOrderDto.patient_id,
      product_list: createOrderDto.product_list,
      product_type: createOrderDto.product_type,
      shade: createOrderDto.shade,
      tooth_numbers: createOrderDto.tooth_numbers,
      priority: createOrderDto.priority,
      status: createOrderDto.status || OrderStatus.PENDING,
      order_date: new Date(createOrderDto.order_date),
      expected_delivery: new Date(createOrderDto.expected_delivery),
      design_notes: createOrderDto.design_notes ?? null,

      // copy image
      image: productType.product_image,
      image_mime_type: 'image/png',

      clinic_id: createOrderDto.clinic_id ?? null,
      address_id: createOrderDto.address_id ?? null,
    });

    return this.orderRepository.save(order);
  }

  /* ================= UPDATE ORDER ================= */
  async updateOrder(
    orderId: string,
    updateOrderDto: UpdateOrderDto,
  ): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { order_id: orderId },
    });

    if (!order) {
      throw new NotFoundException(`Order not found with ID ${orderId}`);
    }

    // update product type & image
    if (
      updateOrderDto.product_type &&
      updateOrderDto.product_type !== order.product_type
    ) {
      const productType = await this.productTypeRepository.findOne({
        where: { product_name: updateOrderDto.product_type },
      });

      if (!productType || !productType.product_image) {
        throw new BadRequestException(
          `Image not found for product type: ${updateOrderDto.product_type}`,
        );
      }

      order.product_type = updateOrderDto.product_type;
      order.image = productType.product_image;
    }

    if (updateOrderDto.product_list)
      order.product_list = updateOrderDto.product_list;
    if (updateOrderDto.shade) order.shade = updateOrderDto.shade;
    if (updateOrderDto.tooth_numbers)
      order.tooth_numbers = updateOrderDto.tooth_numbers;
    if (updateOrderDto.priority) order.priority = updateOrderDto.priority;

    // ✅ Always set status to PENDING on update
    order.status = OrderStatus.PENDING;
    if (updateOrderDto.order_date)
      order.order_date = new Date(updateOrderDto.order_date);
    if (updateOrderDto.expected_delivery)
      order.expected_delivery = new Date(updateOrderDto.expected_delivery);
    if (updateOrderDto.design_notes !== undefined)
      order.design_notes = updateOrderDto.design_notes;

    if (updateOrderDto.clinic_id) order.clinic_id = updateOrderDto.clinic_id;
    if (updateOrderDto.address_id) order.address_id = updateOrderDto.address_id;

    // always reset status
    order.status = OrderStatus.PENDING;

    return this.orderRepository.save(order);
  }

  /* ================= ORDERS BY PATIENT ================= */
  async getOrdersByPatientId(
    patientId: string,
    page = 1,
    limit = 10,
  ): Promise<PaginatedOrderResponse> {
    const skip = (page - 1) * limit;

    const [orders, total] = await this.orderRepository
      .createQueryBuilder('order')
      .where('order.patient_id = :patientId', { patientId })
      .orderBy(
        `CASE 
          WHEN order.status = 'REJECTED' THEN 0
          ELSE 1
        END`,
        'ASC',
      )
      .addOrderBy('order.created_at', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data: orders.map((o) => ({
        ...o,
        image: o.image ? o.image.toString('base64') : null,
      })),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /* ================= ORDER BY ID ================= */
  async getOrderById(orderId: string): Promise<OrderResponse | null> {
    const order = await this.orderRepository.findOne({
      where: { order_id: orderId },
    });

    return order
      ? { ...order, image: order.image?.toString('base64') ?? null }
      : null;
  }

  /* ================= PRODUCT LIST ================= */
  async getProductList(): Promise<Partial<ProductList>[]> {
    return this.productListRepository.find({
      select: ['list_id', 'list_name'],
      order: { list_name: 'ASC' },
    });
  }

  /* ================= PRODUCT TYPES ================= */
  async getProductTypesByListName(
    listName: string,
  ): Promise<{ product_id: string; product_name: string }[]> {
    return this.productTypeRepository
      .createQueryBuilder('pt')
      .innerJoin('product_list', 'pl', 'pl.list_id = pt.list_id')
      .where('pl.list_name = :listName', { listName })
      .select(['pt.product_id', 'pt.product_name'])
      .orderBy('pt.product_name', 'ASC')
      .getRawMany()
      .then((rows) =>
        rows.map((r) => ({
          product_id: r.pt_product_id,
          product_name: r.pt_product_name,
        })),
      );
  }

  /* ================= PRODUCT IMAGE ================= */
  async getProductImage(
    listName: string,
    typeName: string,
  ): Promise<string | null> {
    const result = await this.productTypeRepository
      .createQueryBuilder('pt')
      .innerJoin('product_list', 'pl', 'pl.list_id = pt.list_id')
      .where('pl.list_name = :listName', { listName })
      .andWhere('pt.product_name = :typeName', { typeName })
      .select(['pt.product_image'])
      .getOne();

    return result?.product_image
      ? result.product_image.toString('base64')
      : null;
  }
}
