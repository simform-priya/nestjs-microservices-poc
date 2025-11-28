import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { ProductService } from './product.service';

@Controller()
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @MessagePattern({ cmd: 'get_products' })
  getProducts() {
    return this.productService.findAll();
  }

  @MessagePattern({ cmd: 'get_product' })
  getProduct(data: { id: number }) {
    return this.productService.findOne(data.id);
  }

  @MessagePattern({ cmd: 'create_product' })
  createProduct(data: any) {
    return this.productService.create(data);
  }

  @MessagePattern({ cmd: 'reserve_stock' })
  reserveStock(data: { id: number; quantity: number }) {
    return this.productService.reserveStock(data.id, data.quantity);
  }

  @MessagePattern({ cmd: 'release_stock' })
  releaseStock(data: { id: number; quantity: number }) {
    return this.productService.releaseStock(data.id, data.quantity);
  }
}
