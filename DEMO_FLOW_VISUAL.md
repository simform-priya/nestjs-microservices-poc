# Visual Demo Flow - Quick Reference

## 🎬 Demo Workflow Visualization

```
┌─────────────────────────────────────────────────────────────────────┐
│                         DEMO TESTING FLOW                           │
└─────────────────────────────────────────────────────────────────────┘

PHASE 1: SETUP & EXPLORATION
═══════════════════════════════

Step 1: Start Services
   ┌─────────────────┐
   │ docker-compose  │
   │      up         │
   └────────┬────────┘
            │
            ▼
   All 4 services running ✓


Step 2: Check Available Data (Postman)
   
   GET /api/users
   ├─ User 1: John Doe
   └─ User 2: Jane Smith
   
   GET /api/products
   ├─ Product 1: Laptop (Stock: 50)
   ├─ Product 2: Mouse (Stock: 100)
   └─ Product 3: Keyboard (Stock: 75)


PHASE 2: TEST SUCCESS SCENARIO
═══════════════════════════════

Step 3: Create Successful Order
   
   POST /api/orders
   Body: { userId: 1, productId: 1, quantity: 2 }
   
   ┌──────────────────────────────────────────┐
   │        SAGA ORCHESTRATOR                 │
   ├──────────────────────────────────────────┤
   │ [1] Validate User                        │
   │     └─> ✅ John Doe exists               │
   │                                          │
   │ [2] Reserve Stock                        │
   │     └─> ✅ Stock: 50 → 48                │
   │                                          │
   │ [3] Create Order                         │
   │     └─> ✅ Order #169999... created      │
   │                                          │
   │ Result: ✅ SUCCESS                       │
   └──────────────────────────────────────────┘
   
   Response: 200 OK
   {
     "success": true,
     "order": {
       "id": 1699999999999,
       "status": "confirmed",
       "totalPrice": 1999.98
     }
   }


Step 4: Verify Changes
   
   GET /api/products/1
   └─> Stock: 48 ✓ (reduced from 50)
   
   GET /api/orders
   └─> 1 order listed ✓


PHASE 3: TEST ROLLBACK SCENARIOS
═════════════════════════════════

Test A: Invalid User
─────────────────────
   POST /api/orders
   Body: { userId: 999, productId: 1, quantity: 2 }
   
   ┌──────────────────────────────────────────┐
   │        SAGA ORCHESTRATOR                 │
   ├──────────────────────────────────────────┤
   │ [1] Validate User                        │
   │     └─> ❌ User 999 not found            │
   │                                          │
   │ 🔄 ROLLBACK INITIATED                    │
   │     └─> No changes to rollback           │
   │                                          │
   │ Result: ❌ FAILED, ✅ COMPENSATED        │
   └──────────────────────────────────────────┘
   
   Response: 200 OK
   {
     "success": false,
     "error": "User not found",
     "compensated": true
   }


Test B: Insufficient Stock
───────────────────────────
   POST /api/orders
   Body: { userId: 1, productId: 1, quantity: 1000 }
   
   ┌──────────────────────────────────────────┐
   │        SAGA ORCHESTRATOR                 │
   ├──────────────────────────────────────────┤
   │ [1] Validate User                        │
   │     └─> ✅ John Doe exists               │
   │                                          │
   │ [2] Reserve Stock                        │
   │     Need: 1000, Have: 48                 │
   │     └─> ❌ Insufficient stock            │
   │                                          │
   │ 🔄 ROLLBACK INITIATED                    │
   │     [2] ← Nothing to release             │
   │     [1] ← No action (read-only)          │
   │                                          │
   │ Result: ❌ FAILED, ✅ COMPENSATED        │
   └──────────────────────────────────────────┘
   
   Response: 200 OK
   {
     "success": false,
     "error": "Insufficient stock",
     "compensated": true
   }


Test C: Invalid Product
────────────────────────
   POST /api/orders
   Body: { userId: 1, productId: 999, quantity: 2 }
   
   ┌──────────────────────────────────────────┐
   │        SAGA ORCHESTRATOR                 │
   ├──────────────────────────────────────────┤
   │ [1] Validate User                        │
   │     └─> ✅ John Doe exists               │
   │                                          │
   │ [2] Reserve Stock                        │
   │     └─> ❌ Product 999 not found         │
   │                                          │
   │ 🔄 ROLLBACK INITIATED                    │
   │     [2] ← Nothing to release             │
   │     [1] ← No action (read-only)          │
   │                                          │
   │ Result: ❌ FAILED, ✅ COMPENSATED        │
   └──────────────────────────────────────────┘
   
   Response: 200 OK
   {
     "success": false,
     "error": "Product not found",
     "compensated": true
   }


Step 5: Final Verification
   
   GET /api/products/1
   └─> Stock: 48 ✓ (unchanged despite 3 failed orders!)
   
   GET /api/orders
   └─> 1 order listed ✓ (only successful order stored)


PHASE 4: MONITOR LOGS
══════════════════════

Terminal Command:
   docker-compose logs -f order-service | grep SAGA

You'll see output like:
   [SAGA] Step 1: Validating user 1
   [SAGA] ✓ User validated: John Doe
   [SAGA] Step 2: Reserving stock for product 1
   [SAGA] ✓ Stock reserved: 2 units
   [SAGA] Step 3: Creating order
   [SAGA] ✓ Order created: #1699999999999
   [SAGA] ✅ All saga steps completed successfully

Or for failures:
   [SAGA] ❌ Saga failed: Insufficient stock
   [SAGA] Starting compensation (rollback)...
   [SAGA] ✓ Compensation completed


═══════════════════════════════════════════════════════════════════
                    KEY OBSERVATIONS
═══════════════════════════════════════════════════════════════════

✅ WHAT WORKS:
   • Valid orders create records and reduce stock
   • Invalid requests are rejected immediately
   • Stock is never reserved for failed orders
   • System remains consistent at all times

❌ WHAT FAILS (As Expected):
   • User doesn't exist → No order created
   • Product doesn't exist → No order created
   • Insufficient stock → No order created
   • All failures include "compensated: true"

🔄 ROLLBACK BEHAVIOR:
   • Happens automatically
   • Executes in reverse order
   • Logged for visibility
   • Guarantees consistency

═══════════════════════════════════════════════════════════════════
```

## 📊 Data State Tracking

### Initial State
```
Users: 2 (ID: 1, 2)
Products: 3
  - Laptop (ID: 1): Stock 50
  - Mouse (ID: 2): Stock 100
  - Keyboard (ID: 3): Stock 75
Orders: 0
```

### After Successful Order (2 Laptops)
```
Users: 2 (unchanged)
Products: 3
  - Laptop (ID: 1): Stock 48 ← CHANGED
  - Mouse (ID: 2): Stock 100
  - Keyboard (ID: 3): Stock 75
Orders: 1 ← NEW ORDER CREATED
```

### After 3 Failed Orders
```
Users: 2 (unchanged)
Products: 3
  - Laptop (ID: 1): Stock 48 ← STILL 48!
  - Mouse (ID: 2): Stock 100
  - Keyboard (ID: 3): Stock 75
Orders: 1 ← STILL ONLY 1 ORDER!
```

**Key Point:** Failed orders don't affect the system state!

## 🎯 Test Success Criteria

### ✅ You Know It's Working When:

1. **Successful Order**
   - [ ] Response has `"success": true`
   - [ ] Order has `"status": "confirmed"`
   - [ ] Stock is reduced
   - [ ] Order appears in GET /api/orders

2. **Failed Order (User Not Found)**
   - [ ] Response has `"success": false`
   - [ ] Response has `"compensated": true`
   - [ ] Stock is unchanged
   - [ ] No new order in GET /api/orders

3. **Failed Order (Insufficient Stock)**
   - [ ] Response has `"success": false`
   - [ ] Response has `"error": "Insufficient stock"`
   - [ ] Stock is unchanged
   - [ ] No new order created

4. **Saga Logs**
   - [ ] See `[SAGA]` messages in logs
   - [ ] See ✓ for successful steps
   - [ ] See ❌ for failed steps
   - [ ] See 🔄 compensation messages

## 🔍 Troubleshooting

### Problem: Services won't start
```bash
# Solution: Clean restart
docker-compose down
docker-compose up --build
```

### Problem: Port already in use
```bash
# Check what's using the ports
lsof -i :3000  # API Gateway
lsof -i :3001  # User Service
lsof -i :3002  # Product Service
lsof -i :3003  # Order Service

# Kill the processes or change ports in docker-compose.yml
```

### Problem: Not seeing logs
```bash
# Check if order-service is running
docker-compose ps

# View all logs
docker-compose logs order-service

# Follow logs in real-time
docker-compose logs -f order-service
```

### Problem: Stock not updating
```bash
# Restart product service
docker-compose restart product-service

# Check product service logs
docker-compose logs product-service
```

## 🎓 Understanding the Response Times

Typical response times:
- GET requests: ~10-50ms (fast, single service)
- POST order (success): ~100-300ms (3 service calls)
- POST order (failure): ~50-150ms (fails early, fewer calls)

Why POST is slower:
1. API Gateway → Order Service (TCP)
2. Order Service → User Service (TCP)
3. Order Service → Product Service (TCP)
4. Create order in memory
5. Response back through the chain

## 📱 Postman Tips

### Set Environment Variables
```
Variable: baseUrl
Value: http://localhost:3000/api
```

Then use: `{{baseUrl}}/orders`

### Use Tests Tab
Add this to verify responses:

```javascript
// For successful orders
pm.test("Order created successfully", function () {
    pm.response.to.have.status(200);
    pm.expect(pm.response.json().success).to.be.true;
});

// For failed orders
pm.test("Order failed with compensation", function () {
    pm.response.to.have.status(200);
    pm.expect(pm.response.json().success).to.be.false;
    pm.expect(pm.response.json().compensated).to.be.true;
});
```

### Create Test Runner
1. Click "Runner" in Postman
2. Select the collection
3. Run all tests in sequence
4. See pass/fail summary

## 🎬 Ready to Demo!

**Recommended Demo Sequence:**
1. Show architecture diagram (README.md)
2. Start services (`docker-compose up`)
3. Run Postman collection in order
4. Show logs for one success and one failure
5. Verify stock changes (or lack thereof)
6. Explain the saga pattern benefits

**Duration:** ~10-15 minutes for full demo

Good luck! 🚀
