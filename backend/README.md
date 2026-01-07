# CloudKitchen Backend

Node.js/Express backend API for the CloudKitchen food delivery platform.

## 🚀 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js with TypeScript
- **Database**: MongoDB with Prisma ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: Zod
- **Real-time**: Socket.IO
- **Security**: Helmet, CORS
- **Environment**: dotenv

## 📁 Project Structure

```
backend/
├── src/
│   ├── controllers/        # Request handlers
│   │   ├── auth.controller.ts
│   │   ├── dish.controller.ts
│   │   ├── kitchen.controller.ts
│   │   ├── order.controller.ts
│   │   ├── favorite.controller.ts
│   │   ├── promoCode.controller.ts
│   │   ├── analytics.controller.ts
│   │   └── ...
│   ├── routes/             # API route definitions
│   │   ├── auth.routes.ts
│   │   ├── dish.routes.ts
│   │   ├── order.routes.ts
│   │   └── ...
│   ├── middleware/         # Custom middleware
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   └── ...
│   ├── config/             # Configuration files
│   │   └── database.ts
│   ├── socket/             # Socket.IO handlers
│   │   └── orderSocket.ts
│   ├── services/           # Business logic
│   ├── types/              # TypeScript types
│   ├── scripts/            # Utility scripts
│   │   └── seed.ts
│   └── server.ts           # Application entry point
├── prisma/
│   └── schema.prisma       # Database schema
├── .env                    # Environment variables
├── package.json
└── tsconfig.json
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### Installation

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Create a `.env` file in the backend directory:

```env
PORT=3000

# MongoDB Connection (MongoDB Atlas)
DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/cloudkitchen?retryWrites=true&w=majority"

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Frontend URL (for CORS)
FRONTEND_ORIGIN=http://localhost:5173

# Optional Services (can use dummy values for development)
CLOUDINARY_CLOUD_NAME=demo
CLOUDINARY_API_KEY=demo
CLOUDINARY_API_SECRET=demo

STRIPE_SECRET_KEY=sk_test_dummy

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

REDIS_URL=redis://localhost:6379
```

4. **Set up Prisma and Database**

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push
```

5. **Seed the database with test data**

```bash
npx ts-node src/scripts/seed.ts
```

This creates:
- 6 test kitchens with dishes
- Admin account
- Customer account
- Kitchen user accounts

6. **Start development server**

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### Production Build

```bash
npm run build
npm start
```

## 🗄️ Database Schema

### Core Models

**User**
- Stores customer, kitchen, and admin accounts
- Fields: email, password (hashed), name, role, phone, kitchenId

**Kitchen**
- Cloud kitchen information
- Fields: name, cuisine, description, address, isApproved, isActive

**Dish**
- Menu items
- Fields: name, price, category, image, isAvailable, preparationTime

**Order**
- Customer orders
- Fields: userId, kitchenId, items, status, total, deliveryAddress

**Favorite**
- User's saved dishes
- Fields: userId, dishId

**PromoCode**
- Discount codes
- Fields: code, discountType, discountValue, expiresAt, usageLimit

**Review**
- Dish and kitchen ratings
- Fields: userId, dishId/kitchenId, rating, comment

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/signup      - Register new user
POST   /api/auth/login       - User login
GET    /api/auth/me          - Get current user
```

### Dishes
```
GET    /api/dishes           - Get all dishes
GET    /api/dishes/:id       - Get dish by ID
POST   /api/dishes           - Create dish (Kitchen only)
PUT    /api/dishes/:id       - Update dish (Kitchen only)
DELETE /api/dishes/:id       - Delete dish (Kitchen only)
```

### Orders
```
GET    /api/orders                    - Get user orders
POST   /api/orders                    - Create new order
GET    /api/orders/:id                - Get order details
PUT    /api/orders/:id/status         - Update order status (Kitchen)
GET    /api/orders/kitchen-orders     - Get kitchen's orders (Kitchen)
```

### Kitchens
```
GET    /api/kitchens                  - Get all approved kitchens
POST   /api/kitchens/register         - Register new kitchen
GET    /api/admin/kitchens/pending    - Get pending approvals (Admin)
PUT    /api/admin/kitchens/:id/approve - Approve kitchen (Admin)
PUT    /api/admin/kitchens/:id/reject  - Reject kitchen (Admin)
```

### Favorites
```
GET    /api/users/favorites           - Get user favorites
POST   /api/users/favorites           - Add to favorites
DELETE /api/users/favorites/:dishId   - Remove from favorites
```

### Promo Codes
```
POST   /api/promo-codes/validate      - Validate promo code
POST   /api/admin/promo-codes         - Create promo code (Admin)
GET    /api/admin/promo-codes         - Get all promo codes (Admin)
```

### Analytics
```
GET    /api/analytics/customer        - Customer analytics
GET    /api/analytics/kitchen         - Kitchen analytics (Kitchen)
GET    /api/analytics/admin           - Platform analytics (Admin)
```

## 🔐 Authentication & Authorization

### JWT Authentication
- Tokens are signed with JWT_SECRET
- Tokens expire in 7 days
- Include token in Authorization header: `Bearer <token>`

### Role-Based Access Control
- **Customer**: Can browse, order, and track deliveries
- **Kitchen**: Can manage menu and orders
- **Admin**: Full platform access

### Middleware
```typescript
// Protect routes
router.get('/protected', authenticateJWT, handler);

// Require specific role
router.get('/admin-only', authenticateJWT, requireAdmin, handler);
router.get('/kitchen-only', authenticateJWT, requireKitchen, handler);
```

## 🔄 Real-time Features (Socket.IO)

### Events

**Client → Server**
- `join-kitchen` - Kitchen joins their room
- `join-order` - Customer joins order tracking room

**Server → Client**
- `new-order` - New order notification to kitchen
- `order-status-update` - Order status changed
- `driver-location-update` - Live delivery tracking

## 🗃️ Database Management

### Prisma Commands

```bash
# Generate Prisma Client
npx prisma generate

# Push schema changes to database
npx prisma db push

# Open Prisma Studio (database GUI)
npx prisma studio

# Create migration
npx prisma migrate dev --name migration_name
```

### Seed Database

```bash
npx ts-node src/scripts/seed.ts
```

Creates test data:
- 6 kitchens (Bella Italia, Spice Route, Tokyo Express, etc.)
- 2 dishes per kitchen
- Admin, customer, and kitchen accounts

## 🔧 Development Scripts

```bash
npm run dev              # Start development server with auto-reload
npm run build            # Compile TypeScript to JavaScript
npm start                # Run production server
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Run database migrations
```

## 🛡️ Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure authentication
- **CORS**: Configured for frontend origin
- **Helmet**: Security headers
- **Input Validation**: Zod schema validation
- **SQL Injection Prevention**: Prisma ORM parameterized queries
- **Rate Limiting**: Express rate limiter (optional)

## 📊 Error Handling

Centralized error handling middleware:
```typescript
app.use(errorHandler);
```

Standard error response format:
```json
{
  "message": "Error description",
  "error": "Detailed error (dev only)"
}
```

## 🧪 Testing API

### Using curl
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@test.com","password":"customer123"}'

# Get dishes (with auth)
curl http://localhost:3000/api/dishes \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Using Postman/Thunder Client
1. Import API endpoints
2. Set Authorization header with JWT token
3. Test all endpoints

## 🐛 Common Issues

### Database Connection Failed
- Verify DATABASE_URL in .env
- Check MongoDB Atlas IP whitelist
- Ensure database exists

### Port Already in Use
```bash
# Kill process on port 3000
npx kill-port 3000
```

### Prisma Client Not Generated
```bash
npx prisma generate
```

## 📦 Key Dependencies

- **express** - Web framework
- **@prisma/client** - Database ORM
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **zod** - Schema validation
- **socket.io** - Real-time communication
- **helmet** - Security headers
- **cors** - Cross-origin requests
- **dotenv** - Environment variables

## 🚀 Deployment

### Environment Variables
Ensure all production environment variables are set:
- DATABASE_URL (MongoDB Atlas)
- JWT_SECRET (strong secret key)
- FRONTEND_ORIGIN (production frontend URL)

### Build and Deploy
```bash
npm run build
npm start
```

## 📄 License

This project is for educational purposes.

---

**Built with ❤️ using Node.js, Express, and MongoDB**
