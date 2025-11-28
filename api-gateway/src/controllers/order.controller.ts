import { Controller, Get, Post, Body, Param, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller('orders')
export class OrderController {
  constructor(
    @Inject('ORDER_SERVICE') private readonly orderClient: ClientProxy,
  ) {}

  @Get()
  async findAll() {
    return firstValueFrom(this.orderClient.send({ cmd: 'get_orders' }, {}));
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return firstValueFrom(
      this.orderClient.send({ cmd: 'get_order' }, { id: parseInt(id) }),
    );
  }

  @Post()
  async create(@Body() createOrderDto: any) {
    return firstValueFrom(
      this.orderClient.send({ cmd: 'create_order' }, createOrderDto),
    );
  }
}
