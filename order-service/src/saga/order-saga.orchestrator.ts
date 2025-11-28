import { Injectable, Inject, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

interface SagaStep {
  name: string;
  execute: () => Promise<any>;
  compensate: () => Promise<any>;
}

interface CreateOrderData {
  userId: number;
  productId: number;
  quantity: number;
}

@Injectable()
export class OrderSagaOrchestrator {
  private readonly logger = new Logger(OrderSagaOrchestrator.name);

  constructor(
    @Inject('USER_SERVICE') private readonly userClient: ClientProxy,
    @Inject('PRODUCT_SERVICE') private readonly productClient: ClientProxy,
  ) {}

  async executeCreateOrderSaga(orderData: CreateOrderData): Promise<any> {
    const executedSteps: SagaStep[] = [];
    let user: any = null;
    let stockReservation: any = null;
    let order: any = null;

    try {
      // Step 1: Validate User
      this.logger.log(`[SAGA] Step 1: Validating user ${orderData.userId}`);
      const validateUserStep: SagaStep = {
        name: 'Validate User',
        execute: async () => {
          user = await firstValueFrom(
            this.userClient.send({ cmd: 'get_user' }, { id: orderData.userId }),
          );
          if (!user) {
            throw new Error('User not found');
          }
          this.logger.log(`[SAGA] ✓ User validated: ${user.name}`);
          return user;
        },
        compensate: async () => {
          // No compensation needed for validation
          this.logger.log('[SAGA] No compensation needed for user validation');
        },
      };

      await validateUserStep.execute();
      executedSteps.push(validateUserStep);

      // Step 2: Reserve Stock
      this.logger.log(`[SAGA] Step 2: Reserving stock for product ${orderData.productId}`);
      const reserveStockStep: SagaStep = {
        name: 'Reserve Stock',
        execute: async () => {
          stockReservation = await firstValueFrom(
            this.productClient.send(
              { cmd: 'reserve_stock' },
              { id: orderData.productId, quantity: orderData.quantity },
            ),
          );

          if (!stockReservation.success) {
            throw new Error(stockReservation.message || 'Failed to reserve stock');
          }
          this.logger.log(`[SAGA] ✓ Stock reserved: ${orderData.quantity} units`);
          return stockReservation;
        },
        compensate: async () => {
          // Compensating transaction: Release the reserved stock
          this.logger.log('[SAGA] ⚠️  COMPENSATING: Releasing reserved stock');
          await firstValueFrom(
            this.productClient.send(
              { cmd: 'release_stock' },
              { id: orderData.productId, quantity: orderData.quantity },
            ),
          );
          this.logger.log('[SAGA] ✓ Stock released (compensation complete)');
        },
      };

      await reserveStockStep.execute();
      executedSteps.push(reserveStockStep);

      // Step 3: Create Order
      this.logger.log(`[SAGA] Step 3: Creating order`);
      const createOrderStep: SagaStep = {
        name: 'Create Order',
        execute: async () => {
          order = {
            id: Date.now(), // Simple ID generation
            userId: orderData.userId,
            productId: orderData.productId,
            quantity: orderData.quantity,
            status: 'confirmed',
            createdAt: new Date(),
            userName: user.name,
            productName: stockReservation.product?.name,
            totalPrice: stockReservation.product?.price * orderData.quantity,
          };
          this.logger.log(`[SAGA] ✓ Order created: #${order.id}`);
          return order;
        },
        compensate: async () => {
          // Compensating transaction: Mark order as cancelled
          this.logger.log('[SAGA] ⚠️  COMPENSATING: Cancelling order');
          if (order) {
            order.status = 'cancelled';
          }
          this.logger.log('[SAGA] ✓ Order cancelled (compensation complete)');
        },
      };

      await createOrderStep.execute();
      executedSteps.push(createOrderStep);

      // All steps succeeded
      this.logger.log('[SAGA] ✅ All saga steps completed successfully');
      return {
        success: true,
        order,
      };

    } catch (error) {
      // Saga failed - execute compensating transactions in reverse order
      this.logger.error(`[SAGA] ❌ Saga failed: ${error.message}`);
      this.logger.log('[SAGA] Starting compensation (rollback)...');

      for (let i = executedSteps.length - 1; i >= 0; i--) {
        try {
          this.logger.log(`[SAGA] Compensating step: ${executedSteps[i].name}`);
          await executedSteps[i].compensate();
        } catch (compensationError) {
          this.logger.error(
            `[SAGA] ⚠️  Compensation failed for ${executedSteps[i].name}: ${compensationError.message}`,
          );
          // In production, you might want to store this in a dead letter queue
        }
      }

      this.logger.log('[SAGA] ✓ Compensation completed (rollback finished)');
      
      return {
        success: false,
        error: error.message,
        compensated: true,
      };
    }
  }
}
