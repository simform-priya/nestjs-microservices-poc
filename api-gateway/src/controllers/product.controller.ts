import { Controller, Get, Post, Body, Param, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller('products')
export class ProductController {
  constructor(
    @Inject('PRODUCT_SERVICE') private readonly productClient: ClientProxy,
  ) {}

  @Get()
  async findAll() {
    return firstValueFrom(this.productClient.send({ cmd: 'get_products' }, {}));
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return firstValueFrom(
      this.productClient.send({ cmd: 'get_product' }, { id: parseInt(id) }),
    );
  }

  @Post()
  async create(@Body() createProductDto: any) {
    return firstValueFrom(
      this.productClient.send({ cmd: 'create_product' }, createProductDto),
    );
  }
}
