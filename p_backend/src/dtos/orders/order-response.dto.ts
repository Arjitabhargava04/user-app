import { Order } from '../../entities/order.entity';

export interface OrderResponse extends Omit<Order, 'image'> {
    image: string | null;
}

export interface PaginatedOrderResponse {
    data: OrderResponse[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}
