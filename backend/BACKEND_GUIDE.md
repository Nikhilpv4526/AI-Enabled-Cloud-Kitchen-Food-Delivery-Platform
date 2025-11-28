# 🚀 CloudKitchen Backend Development Guide

## 📊 Complete Backend Architecture

### Technology Stack Recommendations

#### **Option 1: Node.js + Express (Recommended for AI)**
**Best AI to use: Claude (Anthropic) or Cursor AI**

**Stack:**
- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: PostgreSQL (primary) + Redis (caching)
- **ORM**: Prisma or TypeORM
- **Real-time**: Socket.io
- **File Storage**: AWS S3 / Cloudinary
- **Payment**: Stripe / Razorpay
- **Auth**: JWT + Passport.js

**Why this stack?**
- ✅ JavaScript/TypeScript consistency with frontend
- ✅ Massive ecosystem
- ✅ Easy to integrate Socket.io for real-time features
- ✅ AI coding assistants excel at Node.js

---

#### **Option 2: Python + FastAPI**
**Best AI to use: Cursor AI or GitHub Copilot**

**Stack:**
- **Framework**: FastAPI
- **Database**: PostgreSQL + Redis
- **ORM**: SQLAlchemy
- **Real-time**: WebSockets (built-in FastAPI)
- **Auth**: JWT + OAuth2 

**Why this stack?**
- ✅ Fastest Python framework
- ✅ Auto-generated API docs (Swagger)
- ✅ Great for ML/AI features later
- ✅ Type hints similar to TypeScript

---

#### **Option 3: Go + Gin (High Performance)**
**Best AI to use**: Cursor AI

**Why?**
- ✅ Extremely fast and scalable
- ✅ Low memory footprint
- ✅ Built-in concurrency

---

## 🎯 Recommended: Node.js + Express + PostgreSQL + Socket.io

### Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   ├── redis.ts
│   │   └── socketio.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── kitchen.controller.ts
│   │   ├── dish.controller.ts
│   │   ├── order.controller.ts
│   │   ├── review.controller.ts
│   │   └── payment.controller.ts
│   ├── models/
│   │   ├── User.ts
│   │   ├── Kitchen.ts
│   │   ├── Dish.ts
│   │   ├── Order.ts
│   │   ├── Review.ts
│   │   └── Address.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── kitchen.routes.ts
│   │   ├── dish.routes.ts
│   │   ├── order.routes.ts
│   │   └── review.routes.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── validation.middleware.ts
│   │   ├── error.middleware.ts
│   │   └── upload.middleware.ts
│   ├── services/
│   │   ├── email.service.ts
│   │   ├── sms.service.ts
│   │   ├── payment.service.ts
│   │   ├── notification.service.ts
│   │   └── analytics.service.ts
│   ├── utils/
│   │   ├── jwt.ts
│   │   ├── bcrypt.ts
│   │   └── validators.ts
│   ├── socket/
│   │   ├── orderSocket.ts
│   │   └── notificationSocket.ts
│   └── server.ts
├── prisma/
│   └── schema.prisma
├── .env.example
├── package.json
└── tsconfig.json
```

---

## 📝 Database Schema (Prisma)

### Step 1: Install Prisma

```bash
npm init -y
npm install prisma typescript ts-node @types/node --save-dev
npx prisma init
```

### Step 2: Define Schema (`prisma/schema.prisma`)

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum UserRole {
  CUSTOMER
  KITCHEN
  ADMIN
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PREPARING
  READY
  OUT_FOR_DELIVERY
  DELIVERED
  CANCELLED
}

enum PaymentStatus {
  PENDING
  PAID
  FAILED
  REFUNDED
}

model User {
  id            String    @id @default(uuid())
  email         String    @unique
  password      String
  name          String
  phone         String?
  role          UserRole  @default(CUSTOMER)
  avatar        String?
  isVerified    Boolean   @default(false)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  addresses     Address[]
  orders        Order[]
  reviews       Review[]
  favorites     Favorite[]
  kitchen       Kitchen?
  notifications Notification[]
}

model Address {
  id        String   @id @default(uuid())
  userId    String
  label     String   // Home, Work, etc.
  street    String
  city      String
  state     String
  zipCode   String
  country   String   @default("USA")
  isDefault Boolean  @default(false)
  createdAt DateTime @default(now())
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  orders    Order[]
  
  @@index([userId])
}

model Kitchen {
  id            String   @id @default(uuid())
  ownerId       String   @unique
  name          String
  description   String
  cuisine       String
  rating        Float    @default(0)
  reviewCount   Int      @default(0)
  image         String
  coverImage    String?
  deliveryTime  String
  minimumOrder  Float
  address       String
  phone         String
  email         String
  isActive      Boolean  @default(true)
  isApproved    Boolean  @default(false)
  businessLicense String
  fssaiNumber   String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  owner         User     @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  dishes        Dish[]
  orders        Order[]
  reviews       Review[]
  
  @@index([cuisine])
  @@index([isActive])
}

model Dish {
  id               String   @id @default(uuid())
  kitchenId        String
  name             String
  description      String
  price            Float
  rating           Float    @default(0)
  reviewCount      Int      @default(0)
  image            String
  category         String
  preparationTime  Int      // minutes
  isVegetarian     Boolean  @default(false)
  isVegan          Boolean  @default(false)
  allergens        String[] // Array of allergens
  ingredients      String[] // Array of ingredients
  calories         Int?
  isAvailable      Boolean  @default(true)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
  
  kitchen          Kitchen  @relation(fields: [kitchenId], references: [id], onDelete: Cascade)
  orderItems       OrderItem[]
  reviews          Review[]
  favorites        Favorite[]
  
  @@index([kitchenId])
  @@index([category])
}

model Order {
  id                    String        @id @default(uuid())
  userId                String
  kitchenId             String
  addressId             String
  subtotal              Float
  deliveryFee           Float
  tax                   Float
  discount              Float         @default(0)
  total                 Float
  status                OrderStatus   @default(PENDING)
  paymentStatus         PaymentStatus @default(PENDING)
  paymentMethod         String        // card, cash, wallet
  paymentIntentId       String?
  customerPhone         String
  estimatedDeliveryTime DateTime?
  actualDeliveryTime    DateTime?
  driverName            String?
  driverPhone           String?
  driverVehicle         String?
  specialInstructions   String?
  createdAt             DateTime      @default(now())
  updatedAt             DateTime      @updatedAt
  
  user                  User          @relation(fields: [userId], references: [id])
  kitchen               Kitchen       @relation(fields: [kitchenId], references: [id])
  address               Address       @relation(fields: [addressId], references: [id])
  items                 OrderItem[]
  statusHistory         OrderStatusHistory[]
  
  @@index([userId])
  @@index([kitchenId])
  @@index([status])
  @@index([createdAt])
}

model OrderItem {
  id                  String  @id @default(uuid())
  orderId             String
  dishId              String
  quantity            Int
  price               Float
  specialInstructions String?
  
  order               Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  dish                Dish    @relation(fields: [dishId], references: [id])
  
  @@index([orderId])
}

model OrderStatusHistory {
  id        String      @id @default(uuid())
  orderId   String
  status    OrderStatus
  timestamp DateTime    @default(now())
  note      String?
  
  order     Order       @relation(fields: [orderId], references: [id], onDelete: Cascade)
  
  @@index([orderId])
}

model Review {
  id        String   @id @default(uuid())
  userId    String
  dishId    String?
  kitchenId String?
  rating    Int      // 1-5
  comment   String
  images    String[] // Array of image URLs
  helpful   Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  dish      Dish?    @relation(fields: [dishId], references: [id], onDelete: Cascade)
  kitchen   Kitchen? @relation(fields: [kitchenId], references: [id], onDelete: Cascade)
  
  @@index([userId])
  @@index([dishId])
  @@index([kitchenId])
}

model Favorite {
  id        String   @id @default(uuid())
  userId    String
  dishId    String
  createdAt DateTime @default(now())
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  dish      Dish     @relation(fields: [dishId], references: [id], onDelete: Cascade)
  
  @@unique([userId, dishId])
  @@index([userId])
}

model Notification {
  id        String   @id @default(uuid())
  userId    String
  type      String   // order, promotion, system
  title     String
  message   String
  isRead    Boolean  @default(false)
  actionUrl String?
  metadata  Json?
  createdAt DateTime @default(now())
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
  @@index([isRead])
}

model PromoCode {
  id            String   @id @default(uuid())
  code          String   @unique
  description   String
  discountType  String   // percentage, fixed
  discountValue Float
  minimumOrder  Float
  maxDiscount   Float?
  expiresAt     DateTime
  usageLimit    Int
  usageCount    Int      @default(0)
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  
  @@index([code])
}
```

---

## 🔌 API Endpoints Reference

All endpoints are already defined in `/services/api.ts` frontend file!

### Authentication
- `POST /api/auth/signup` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout
- `POST /api/auth/forgot-password` - Password reset
- `POST /api/auth/verify-email` - Email verification

### Kitchens
- `GET /api/kitchens` - List kitchens (with filters)
- `GET /api/kitchens/:id` - Get kitchen details
- `POST /api/kitchens` - Create kitchen (kitchen role)
- `PUT /api/kitchens/:id` - Update kitchen
- `GET /api/kitchens/:id/dishes` - Get kitchen menu

### Dishes
- `GET /api/dishes/:id` - Get dish details
- `POST /api/dishes` - Create dish (kitchen role)
- `PUT /api/dishes/:id` - Update dish
- `DELETE /api/dishes/:id` - Delete dish

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/:id` - Get order details
- `GET /api/orders/my-orders` - Get user orders
- `PATCH /api/orders/:id/status` - Update order status
- `GET /api/orders/kitchen-orders` - Kitchen orders (kitchen role)

### Reviews
- `POST /api/reviews` - Create review
- `GET /api/reviews/dish/:dishId` - Dish reviews
- `GET /api/reviews/kitchen/:kitchenId` - Kitchen reviews

### User
- `PUT /api/users/profile` - Update profile
- `POST /api/users/addresses` - Add address
- `GET /api/users/addresses` - Get addresses
- `DELETE /api/users/addresses/:id` - Delete address
- `POST /api/users/favorites` - Add favorite
- `DELETE /api/users/favorites/:dishId` - Remove favorite
- `GET /api/users/favorites` - Get favorites

### Payments
- `POST /api/payments/create-intent` - Create payment
- `POST /api/payments/confirm` - Confirm payment

### Analytics
- `GET /api/analytics/kitchen` - Kitchen stats
- `GET /api/analytics/admin` - Admin stats

---

## 🤖 Which AI to Use for Backend?

### **1. Cursor AI** (HIGHLY RECOMMENDED)
**Why?**
- ✅ Best for full-stack development
- ✅ Understands your entire codebase
- ✅ Can generate entire backend from scratch
- ✅ Excellent at TypeScript + Prisma + Express

**How to use:**
1. Install Cursor: https://cursor.sh
2. Open your backend folder in Cursor
3. Use `Cmd+K` to generate code
4. Prompt: "Create an Express + Prisma backend for CloudKitchen with the schema from BACKEND_GUIDE.md"

---

### **2. Claude (Anthropic)** (EXCELLENT)
**Why?**
- ✅ Best at explaining complex architecture
- ✅ Great at generating boilerplate code
- ✅ Excellent at API design

**How to use:**
1. Go to claude.ai
2. Upload this BACKEND_GUIDE.md
3. Ask: "Generate a complete Express.js backend with this schema"
4. Copy/paste code files one by one

---

### **3. GitHub Copilot** (GOOD)
**Why?**
- ✅ Inline code completion
- ✅ Good for writing individual functions
- ❌ Not great for full architecture

---

### **4. ChatGPT Plus with GPT-4** (GOOD)
**Why?**
- ✅ Good at explaining concepts
- ✅ Can generate code snippets
- ❌ Limited context window
- ❌ Can't access your files directly

---

## 🚀 Quick Start Command for AI

**Copy this prompt to your AI:**

```
I need you to create a complete Node.js backend for a CloudKitchen food delivery app.

Requirements:
- TypeScript
- Express.js
- Prisma ORM with PostgreSQL
- Socket.io for real-time updates
- JWT authentication
- Stripe payment integration
- File upload with Multer
- Redis for caching
- Comprehensive error handling
- Input validation with Zod

Database schema is in /BACKEND_GUIDE.md
Frontend API service is in /services/api.ts

Generate:
1. Complete folder structure
2. All controllers
3. All routes
4. Authentication middleware
5. Socket.io setup for real-time order updates
6. Payment integration
7. Email service (Nodemailer)
8. .env.example file
9. package.json with all dependencies

Make it production-ready with proper error handling, logging, and security.
```

---

## 📦 Essential NPM Packages

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "@prisma/client": "^5.7.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "socket.io": "^4.6.1",
    "stripe": "^14.9.0",
    "multer": "^1.4.5-lts.1",
    "cloudinary": "^1.41.0",
    "nodemailer": "^6.9.7",
    "redis": "^4.6.11",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "express-rate-limit": "^7.1.5",
    "zod": "^3.22.4",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "prisma": "^5.7.0",
    "@types/express": "^4.17.21",
    "@types/node": "^20.10.5",
    "ts-node-dev": "^2.0.0"
  }
}
```

---

## 🔐 Environment Variables (.env.example)

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/cloudkitchen"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"

# Server
PORT=3000
NODE_ENV="development"

# Frontend URL
FRONTEND_URL="http://localhost:5173"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Cloudinary (Image Upload)
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"

# Email (Gmail)
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT=587
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-app-password"

# Twilio (SMS)
TWILIO_ACCOUNT_SID="your-sid"
TWILIO_AUTH_TOKEN="your-token"
TWILIO_PHONE_NUMBER="+1234567890"
```

---

## 🎯 Next Steps

1. **Choose your AI**: Cursor AI (recommended)
2. **Create backend folder**: `mkdir backend && cd backend`
3. **Copy prompt above** to your AI
4. **Let AI generate** the entire backend
5. **Install dependencies**: `npm install`
6. **Setup database**: `npx prisma migrate dev`
7. **Run server**: `npm run dev`
8. **Test with Postman** or use the frontend!

---

## 🔥 Frontend Integration

Once backend is ready, update frontend:

**In `/services/api.ts`:**
```typescript
const BASE_URL = 'http://localhost:3000/api'; // Update this!
```

**In `/.env` (create this file):**
```
VITE_API_URL=http://localhost:3000/api
VITE_WS_URL=ws://localhost:3000
```

---

## 📚 Additional Resources

- **Prisma Docs**: https://www.prisma.io/docs
- **Express.js**: https://expressjs.com
- **Socket.io**: https://socket.io/docs
- **Stripe API**: https://stripe.com/docs/api
- **JWT**: https://jwt.io

---

**You're all set! Use Cursor AI with this guide to build your backend in under 2 hours!** 🚀
