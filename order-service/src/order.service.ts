import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { OrderSagaOrchestrator } from './saga/order-saga.orchestrator';

export interface Order {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
  status: string;
  createdAt: Date;
  userName?: string;
  productName?: string;
  totalPrice?: number;
}

@Injectable()
export class OrderService {
  private orders: Order[] = [];

  constructor(
    @Inject('USER_SERVICE') private readonly userClient: ClientProxy,
    @Inject('PRODUCT_SERVICE') private readonly productClient: ClientProxy,
    private readonly sagaOrchestrator: OrderSagaOrchestrator,
  ) {}

  findAll(): Order[] {
    return this.orders;
  }

  findOne(id: number): Order | null {
    return this.orders.find((order) => order.id === id) || null;
  }

  async create(orderData: {
    userId: number;
    productId: number;
    quantity: number;
  }): Promise<Order | { error: string; compensated?: boolean }> {
    try {
      // Execute Saga pattern with automatic rollback on failure
      const result = await this.sagaOrchestrator.executeCreateOrderSaga(orderData);

      if (!result.success) {
        return { 
          error: result.error, 
          compensated: result.compensated 
        };
      }

      // Store the successfully created order
      this.orders.push(result.order);
      return result.order;

    } catch (error) {
      return { error: 'Failed to create order', compensated: false };
    }
  }

  // Legacy method - kept for backward compatibility
  async createLegacy(orderData: {
    userId: number;
    productId: number;
    quantity: number;
  }): Promise<Order | { error: string }> {
    try {
      // Verify user exists
      const user = await firstValueFrom(
        this.userClient.send({ cmd: 'get_user' }, { id: orderData.userId }),
      );

      if (!user) {
        return { error: 'User not found' };
      }

      // Verify product exists
      const product = await firstValueFrom(
        this.productClient.send(
          { cmd: 'get_product' },
          { id: orderData.productId },
        ),
      );

      if (!product) {
        return { error: 'Product not found' };
      }

      if (product.stock < orderData.quantity) {
        return { error: 'Insufficient stock' };
      }

      // Create order
      const newOrder: Order = {
        id: this.orders.length + 1,
        userId: orderData.userId,
        productId: orderData.productId,
        quantity: orderData.quantity,
        status: 'pending',
        createdAt: new Date(),
      };

      this.orders.push(newOrder);
      return newOrder;
    } catch (error) {
      return { error: 'Failed to create order' };
    }
  }
}
