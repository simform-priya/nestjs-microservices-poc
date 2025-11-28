import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { OrderService, Order } from './order.service';

@Controller()
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @MessagePattern({ cmd: 'get_orders' })
  async getOrders(): Promise<Order[]> {
    return this.orderService.findAll();
  }

  @MessagePattern({ cmd: 'get_order' })
  async getOrder(data: { id: number }) {
    return this.orderService.findOne(data.id);
  }

  @MessagePattern({ cmd: 'create_order' })
  async createOrder(data: any) {
    return this.orderService.create(data);
  }
}
