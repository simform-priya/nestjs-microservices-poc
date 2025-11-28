import { Injectable } from '@nestjs/common';

export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

@Injectable()
export class ProductService {
  private products: Product[] = [
    { id: 1, name: 'Laptop', price: 999.99, stock: 50 },
    { id: 2, name: 'Mouse', price: 29.99, stock: 100 },
    { id: 3, name: 'Keyboard', price: 79.99, stock: 75 },
  ];

  findAll(): Product[] {
    return this.products;
  }

  findOne(id: number): Product | null {
    return this.products.find((product) => product.id === id) || null;
  }

  create(productData: Omit<Product, 'id'>): Product {
    const newProduct = {
      id: this.products.length + 1,
      ...productData,
    };
    this.products.push(newProduct);
    return newProduct;
  }

  updateStock(id: number, quantity: number): Product | null {
    const product = this.findOne(id);
    if (product) {
      product.stock -= quantity;
    }
    return product;
  }

  // Reserve stock for an order (Saga step)
  reserveStock(id: number, quantity: number): { success: boolean; message?: string; product?: Product } {
    const product = this.findOne(id);
    
    if (!product) {
      return { success: false, message: 'Product not found' };
    }
    
    if (product.stock < quantity) {
      return { success: false, message: 'Insufficient stock' };
    }
    
    product.stock -= quantity;
    return { success: true, product };
  }

  // Compensating transaction: Release reserved stock if order fails
  releaseStock(id: number, quantity: number): { success: boolean; message?: string; product?: Product } {
    const product = this.findOne(id);
    
    if (!product) {
      return { success: false, message: 'Product not found' };
    }
    
    product.stock += quantity;
    return { success: true, product };
  }
}
