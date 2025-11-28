# NestJS Microservices POC

A proof-of-concept (POC) demonstrating microservice architecture using NestJS with TCP transport layer, API Gateway pattern, and **Saga Pattern for distributed transaction management with automatic rollback**.

## 📚 Quick Links

- 🚀 **[5-Minute Quick Start](QUICK_START_5MIN.md)** - Get up and running fast
- 📱 **[Postman Testing Guide](POSTMAN_TESTING_GUIDE.md)** - Complete testing instructions
- 🎬 **[Demo Flow Visual](DEMO_FLOW_VISUAL.md)** - Visual walkthrough of the demo
- 📖 **[Saga Implementation Summary](SAGA_IMPLEMENTATION_SUMMARY.md)** - What was implemented
- 📋 **[Saga Quick Reference](SAGA_QUICK_REFERENCE.md)** - Developer quick guide
- 🔄 **[Saga Flow Diagrams](SAGA_FLOW_DIAGRAM.md)** - Detailed transaction flows
- 📥 **[Postman Collection](NestJS-Microservices-Saga.postman_collection.json)** - Import into Postman

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        API Gateway                          │
│                     (Port: 3000)                            │
│                                                             │
│  Routes HTTP requests to appropriate microservices         │
└──────────────┬──────────────┬──────────────┬───────────────┘
               │              │              │
               │              │              │
       ┌───────▼──────┐  ┌────▼─────┐  ┌────▼─────┐
       │    User      │  │ Product  │  │  Order   │
       │  Service     │  │ Service  │  │ Service  │
       │ (Port: 3001) │  │(Port:3002)│  │(Port:3003)│
       └──────────────┘  └──────────┘  └─────┬────┘
                                              │
                              ┌───────────────┴─────────────┐
                              │                             │
                              │  Communicates with User &   │
                              │  Product services via TCP   │
                              └─────────────────────────────┘
```

## 📋 Services Overview

### 1. **API Gateway** (Port 3000)
- Entry point for all client requests
- Routes requests to appropriate microservices
- HTTP REST API endpoints

### 2. **User Service** (Port 3001)
- Manages user data
- TCP-based microservice
- CRUD operations for users

### 3. **Product Service** (Port 3002)
- Manages product catalog
- TCP-based microservice
- CRUD operations for products

### 4. **Order Service** (Port 3003)
- Manages orders
- Communicates with User and Product services
- Validates users and product availability before creating orders
- **Implements Saga Pattern for distributed transactions with automatic rollback**

## 🚀 Features Demonstrated

- ✅ **Microservice Architecture**: Multiple independent services
- ✅ **API Gateway Pattern**: Single entry point for clients
- ✅ **Inter-service Communication**: Services communicate via TCP
- ✅ **Service Discovery**: Services can find and communicate with each other
- ✅ **Containerization**: Docker support for all services
- ✅ **Message Patterns**: Request-response pattern using NestJS
- ✅ **Separation of Concerns**: Each service has a single responsibility
- ✅ **Saga Pattern**: Distributed transaction management with compensating transactions
- ✅ **Automatic Rollback**: Failed transactions are automatically rolled back

## 🛠️ Tech Stack

- **Framework**: NestJS
- **Transport Layer**: TCP
- **Language**: TypeScript
- **Containerization**: Docker & Docker Compose
- **Architecture**: Microservices

## 📦 Project Structure

```
nestjs-microservices-poc/
├── api-gateway/              # API Gateway service
│   ├── src/
│   │   ├── controllers/      # HTTP controllers
│   │   ├── main.ts
│   │   └── app.module.ts
│   ├── Dockerfile
│   └── package.json
├── user-service/             # User microservice
│   ├── src/
│   │   ├── user.controller.ts
│   │   ├── user.service.ts
│   │   ├── main.ts
│   │   └── app.module.ts
│   ├── Dockerfile
│   └── package.json
├── product-service/          # Product microservice
│   ├── src/
│   │   ├── product.controller.ts
│   │   ├── product.service.ts
│   │   ├── main.ts
│   │   └── app.module.ts
│   ├── Dockerfile
│   └── package.json
├── order-service/            # Order microservice
│   ├── src/
│   │   ├── saga/
│   │   │   └── order-saga.orchestrator.ts  # Saga pattern implementation
│   │   ├── order.controller.ts
│   │   ├── order.service.ts
│   │   ├── main.ts
│   │   └── app.module.ts
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── SAGA_TEST_SCENARIOS.js    # Test scenarios for Saga pattern
└── package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Docker and Docker Compose (for containerized setup)

### Option 1: Run with Docker (Recommended)

1. **Clone and navigate to the project**:
   ```bash
   cd nestjs-microservices-poc
   ```

2. **Start all services using Docker Compose**:
   ```bash
   npm run docker:up
   ```

3. **Stop all services**:
   ```bash
   npm run docker:down
   ```

### Option 2: Run Locally

1. **Install dependencies for all services**:
   ```bash
   npm run install:all
   ```

2. **Start each service in a separate terminal**:

   Terminal 1 - User Service:
   ```bash
   npm run dev:user
   ```

   Terminal 2 - Product Service:
   ```bash
   npm run dev:product
   ```

   Terminal 3 - Order Service:
   ```bash
   npm run dev:order
   ```

   Terminal 4 - API Gateway:
   ```bash
   npm run dev:gateway
   ```

## 📡 API Endpoints

### Users

- **GET** `http://localhost:3000/api/users` - Get all users
- **GET** `http://localhost:3000/api/users/:id` - Get user by ID
- **POST** `http://localhost:3000/api/users` - Create a new user
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com"
  }
  ```

### Products

- **GET** `http://localhost:3000/api/products` - Get all products
- **GET** `http://localhost:3000/api/products/:id` - Get product by ID
- **POST** `http://localhost:3000/api/products` - Create a new product
  ```json
  {
    "name": "Laptop",
    "price": 999.99,
    "stock": 50
  }
  ```

### Orders

- **GET** `http://localhost:3000/api/orders` - Get all orders
- **GET** `http://localhost:3000/api/orders/:id` - Get order by ID
- **POST** `http://localhost:3000/api/orders` - Create a new order
  ```json
  {
    "userId": 1,
    "productId": 1,
    "quantity": 2
  }
  ```

## 🧪 Testing the API

### Using cURL

**Get all users:**
```bash
curl http://localhost:3000/api/users
```

**Create a user:**
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice Johnson","email":"alice@example.com"}'
```

**Get all products:**
```bash
curl http://localhost:3000/api/products
```

**Create an order:**
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"userId":1,"productId":1,"quantity":2}'
```

## 🔍 Key Concepts Demonstrated

### 1. API Gateway Pattern
The API Gateway acts as a single entry point, routing HTTP requests to appropriate microservices.

### 2. TCP Transport
Services communicate internally using TCP protocol for efficient inter-service communication.

### 3. Message Patterns
Using NestJS `@MessagePattern` decorator for handling requests in microservices:
```typescript
@MessagePattern({ cmd: 'get_users' })
getUsers() {
  return this.userService.findAll();
}
```

### 4. Client Proxy
Services use `ClientProxy` to communicate with other services:
```typescript
this.userClient.send({ cmd: 'get_user' }, { id: userId })
```

### 5. Service Orchestration
The Order Service demonstrates orchestration by coordinating between User and Product services.

### 6. **Saga Pattern for Distributed Transactions** 🔄

This implementation includes the **Saga Pattern** to handle distributed transactions across microservices with automatic rollback capabilities.

#### What is the Saga Pattern?

In a microservices architecture, a business transaction often spans multiple services. Traditional ACID transactions don't work across distributed services. The Saga pattern solves this by breaking the transaction into a series of local transactions, each with a compensating transaction that can undo its effects.

#### How It Works in This POC

When creating an order, the following steps occur:

```
┌─────────────────────────────────────────────────────────────┐
│                    SAGA EXECUTION FLOW                      │
└─────────────────────────────────────────────────────────────┘

Step 1: Validate User
  ├─ Execute: Check if user exists
  └─ Compensate: None needed (read-only)

Step 2: Reserve Stock  ⚠️ CRITICAL STEP
  ├─ Execute: Reduce product stock
  └─ Compensate: Restore stock (if subsequent steps fail)

Step 3: Create Order
  ├─ Execute: Create order record
  └─ Compensate: Cancel order (mark as cancelled)

✅ SUCCESS: All steps completed → Order confirmed
❌ FAILURE: Any step fails → Compensating transactions execute in reverse
```

#### Implementation Details

**1. Product Service - Stock Reservation**
```typescript
// Reserve stock (can be rolled back)
reserveStock(id: number, quantity: number): {
  success: boolean;
  message?: string;
  product?: Product;
}

// Compensating transaction
releaseStock(id: number, quantity: number): {
  success: boolean;
  message?: string;
  product?: Product;
}
```

**2. Order Saga Orchestrator**
Located in `order-service/src/saga/order-saga.orchestrator.ts`, this orchestrates the entire saga:

- Executes each step sequentially
- Monitors for failures
- Triggers compensating transactions in reverse order if any step fails
- Provides detailed logging of the saga execution

**3. Automatic Rollback**
If any step fails, the saga automatically executes compensating transactions:

```typescript
// Example: Stock reservation fails
[SAGA] Step 1: ✓ User validated
[SAGA] Step 2: ❌ Insufficient stock
[SAGA] ⚠️  Starting compensation (rollback)...
[SAGA] ✓ Compensation completed
```

#### Test Scenarios

Run the test scenarios file to see examples:
```bash
node SAGA_TEST_SCENARIOS.js
```

#### Example Rollback Scenarios

**Scenario 1: Insufficient Stock**
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"userId":1,"productId":1,"quantity":1000}'
```
Result: ❌ Fails at stock reservation, no rollback needed (no changes made yet)

**Scenario 2: Invalid User**
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"userId":999,"productId":1,"quantity":2}'
```
Result: ❌ Fails at user validation, no rollback needed

**Scenario 3: Success**
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"userId":1,"productId":1,"quantity":2}'
```
Result: ✅ All steps succeed, order created, stock reduced

#### Benefits of This Implementation

1. **Data Consistency**: Ensures data remains consistent across services
2. **Automatic Recovery**: Failed transactions are automatically rolled back
3. **Visibility**: Detailed logging shows exactly what happened at each step
4. **Reliability**: Even if compensation fails, it's logged for manual intervention
5. **Scalability**: Pattern scales to handle complex multi-service transactions

#### Saga Pattern vs Two-Phase Commit

| Feature | Saga Pattern | Two-Phase Commit |
|---------|--------------|------------------|
| Performance | ✅ High | ❌ Low |
| Availability | ✅ High | ❌ Requires all services up |
| Complexity | Medium | High |
| Use Case | Microservices | Monolithic/distributed DB |

#### Monitoring Saga Execution

Watch the logs when creating an order to see the saga in action:

```bash
docker-compose logs -f order-service
```

You'll see detailed logs like:
```
[SAGA] Step 1: Validating user 1
[SAGA] ✓ User validated: John Doe
[SAGA] Step 2: Reserving stock for product 1
[SAGA] ✓ Stock reserved: 2 units
[SAGA] Step 3: Creating order
[SAGA] ✓ Order created: #1699999999999
[SAGA] ✅ All saga steps completed successfully
```

## 🔧 Configuration

### Environment Variables

Services can be configured using environment variables:

- `USER_SERVICE_HOST` - Host for User Service (default: localhost)
- `PRODUCT_SERVICE_HOST` - Host for Product Service (default: localhost)
- `ORDER_SERVICE_HOST` - Host for Order Service (default: localhost)

## 📝 Notes

- This is a POC and uses in-memory data storage
- **Implements Saga Pattern for distributed transaction management**
- **Demonstrates automatic rollback when services fail**
- For production, consider adding:
  - Database integration (PostgreSQL, MongoDB, etc.)
  - Message brokers (RabbitMQ, Kafka, Redis) for asynchronous sagas
  - Service discovery (Consul, Eureka)
  - Authentication & Authorization
  - Logging and monitoring (ELK stack, Prometheus)
  - Error handling and retry mechanisms with exponential backoff
  - Health checks
  - API documentation (Swagger/OpenAPI)
  - Saga state persistence for recovery
  - Dead letter queue for failed compensations
  - Circuit breakers for fault tolerance

## 🤝 Contributing

This is a POC project. Feel free to fork and extend it with additional features!

## 📄 License

MIT

---

**Built with ❤️ using NestJS**
