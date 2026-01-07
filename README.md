# CloudKitchen - AI-Enabled Cloud Kitchen Food Delivery Platform

## 📋 Project Overview

CloudKitchen is a comprehensive, full-stack food delivery platform that connects customers with cloud kitchens (virtual restaurants). The platform leverages AI for personalized recommendations, real-time order tracking, and advanced analytics to provide an exceptional user experience for customers, kitchen partners, and administrators.

## 🎯 Key Features

### For Customers
- **Browse & Order**: Explore dishes from multiple cloud kitchens with advanced search and filtering
- **AI-Powered Recommendations**: Personalized dish suggestions based on order history and preferences
- **Favorites System**: Save favorite dishes for quick reordering
- **Promo Codes**: Apply discount codes at checkout (percentage, fixed amount, or free delivery)
- **Real-time Order Tracking**: Track order status with live updates
- **Multiple Addresses**: Manage multiple delivery addresses
- **Order History**: View past orders with detailed information
- **Rewards & Gamification**: Earn points, badges, and unlock achievements
- **Group Ordering**: Collaborate with friends on shared orders
- **Customer Analytics**: View personal ordering statistics and insights
- **Reviews & Ratings**: Rate dishes and kitchens after delivery

### For Kitchen Partners
- **Kitchen Dashboard**: Comprehensive management interface
- **Menu Management**: Add, edit, and manage dishes with images
- **Order Management**: View and update order status in real-time
- **Revenue Analytics**: Track earnings, popular dishes, and performance metrics
- **Dish Availability**: Toggle dish availability on/off
- **Order Notifications**: Real-time alerts for new orders

### For Administrators
- **Admin Dashboard**: Complete platform oversight
- **Kitchen Approval**: Review and approve/reject kitchen applications
- **Platform Analytics**: Monitor revenue, orders, and user activity
- **User Management**: View and manage customer and kitchen accounts
- **Promo Code Management**: Create and manage promotional campaigns

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **State Management**: React Context API
- **UI Components**: Custom components with Radix UI primitives
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation
- **Notifications**: Sonner (toast notifications)
- **Charts**: Recharts
- **Maps**: React Leaflet (for order tracking)
- **Real-time**: Socket.IO Client

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js with TypeScript
- **Database**: MongoDB with Prisma ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **Validation**: Zod
- **Real-time**: Socket.IO
- **Security**: Helmet, CORS
- **Environment**: dotenv

### DevOps & Tools
- **Version Control**: Git
- **Package Manager**: npm
- **Code Quality**: ESLint, TypeScript
- **API Testing**: REST Client / Postman

## 📁 Project Structure

```
cloudkitchen/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── ui/         # Base UI components (buttons, inputs, etc.)
│   │   │   ├── promo/      # Promo code components
│   │   │   ├── recommendations/ # AI recommendation components
│   │   │   └── ...
│   │   ├── pages/          # Page components
│   │   │   ├── HomePage.tsx
│   │   │   ├── CartPage.tsx
│   │   │   ├── OrderStatusPage.tsx
│   │   │   ├── FavoritesPage.tsx
│   │   │   ├── EnhancedKitchenDashboard.tsx
│   │   │   ├── AdminDashboardPage.tsx
│   │   │   └── ...
│   │   ├── context/        # React Context providers
│   │   ├── services/       # API services
│   │   ├── utils/          # Utility functions
│   │   └── types/          # TypeScript type definitions
│   ├── public/             # Static assets
│   └── package.json
│
├── backend/                 # Express backend application
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   │   ├── auth.controller.ts
│   │   │   ├── dish.controller.ts
│   │   │   ├── order.controller.ts
│   │   │   ├── favorite.controller.ts
│   │   │   ├── promoCode.controller.ts
│   │   │   └── ...
│   │   ├── routes/         # API route definitions
│   │   ├── middleware/     # Custom middleware (auth, error handling)
│   │   ├── config/         # Configuration files
│   │   ├── socket/         # Socket.IO event handlers
│   │   └── server.ts       # Application entry point
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   └── package.json
│
└── README.md               # This file
```

## 🗄️ Database Schema

### Core Models
- **User**: Customer, Kitchen, and Admin accounts
- **Kitchen**: Cloud kitchen information and approval status
- **Dish**: Menu items with pricing, categories, and availability
- **Order**: Customer orders with items, status, and delivery info
- **Address**: Customer delivery addresses
- **Favorite**: User's saved dishes
- **PromoCode**: Discount codes and campaigns
- **Review**: Dish and kitchen ratings
- **Notification**: User notifications
- **GroupOrder**: Collaborative ordering sessions

## 🔐 Authentication & Authorization

- **JWT-based authentication** with secure token storage
- **Role-based access control** (Customer, Kitchen, Admin)
- **Protected routes** on both frontend and backend
- **Password encryption** using bcrypt
- **Token expiration** and refresh mechanisms

## 🎨 Key Features Implementation

### 1. AI-Powered Recommendations
- Analyzes user order history and preferences
- Considers dish ratings, popularity, and categories
- Provides personalized suggestions with reasoning
- Horizontal scrolling interface for easy browsing
- Direct "Add to Cart" functionality

### 2. Favorites System
- One-click favorite/unfavorite with heart icon
- Dedicated favorites page with all saved dishes
- Persistent storage across sessions
- Quick access to frequently ordered items

### 3. Promo Code System
- Multiple discount types: percentage, fixed amount, free delivery
- Minimum order requirements
- Usage limits and expiration dates
- Real-time validation at checkout
- Automatic discount calculation

### 4. Real-time Order Tracking
- Live order status updates via Socket.IO
- Interactive map with driver location (Leaflet)
- Status history timeline
- Estimated delivery time
- Driver contact information

### 5. Gamification & Rewards
- Points system for orders
- Achievement badges (First Order, Loyal Customer, etc.)
- Tier-based rewards (Bronze, Silver, Gold, Platinum)
- Progress tracking dashboard
- Milestone celebrations

### 6. Analytics Dashboards

**Customer Analytics:**
- Total orders and spending
- Favorite cuisines and dishes
- Order frequency charts
- Spending patterns over time

**Kitchen Analytics:**
- Revenue tracking
- Popular dishes analysis
- Order volume trends
- Customer ratings

**Admin Analytics:**
- Platform-wide revenue
- Total orders and users
- Kitchen performance comparison
- Growth metrics

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB database
- npm or yarn package manager

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd cloudkitchen
```

2. **Backend Setup**
```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env with your MongoDB connection string and JWT secret

# Run Prisma migrations
npx prisma generate
npx prisma db push

# Start backend server
npm run dev
```

3. **Frontend Setup**
```bash
cd frontend
npm install

# Start frontend development server
npm run dev
```

4. **Access the Application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

### Seed Database with Test Data

After setting up the backend, run the seed script to populate the database with test kitchens and users:

```bash
cd backend
npx ts-node src/scripts/seed.ts
```

This will create:
- 6 test kitchens (Bella Italia, Spice Route, Tokyo Express, Bangkok Street, Mediterranean Delight, Burger House)
- Each kitchen with 2 sample dishes
- Admin, customer, and kitchen user accounts

### Default Test Accounts

**Customer:**
- Email: customer@test.com
- Password: customer123

**Kitchen Partners:**
- Email: bellaitalia@kitchen.com (or any kitchen email)
- Password: kitchen123

**Admin:**
- Email: admin@cloudkitchen.com
- Password: admin123

## 📡 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Dishes
- `GET /api/dishes` - Get all dishes
- `GET /api/dishes/:id` - Get dish by ID
- `POST /api/dishes` - Create dish (Kitchen only)
- `PUT /api/dishes/:id` - Update dish (Kitchen only)
- `DELETE /api/dishes/:id` - Delete dish (Kitchen only)

### Orders
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create new order
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status (Kitchen only)

### Favorites
- `GET /api/users/favorites` - Get user favorites
- `POST /api/users/favorites` - Add to favorites
- `DELETE /api/users/favorites/:dishId` - Remove from favorites

### Promo Codes
- `POST /api/promo-codes/validate` - Validate promo code
- `POST /api/admin/promo-codes` - Create promo code (Admin only)
- `GET /api/admin/promo-codes` - Get all promo codes (Admin only)

### Kitchens
- `GET /api/kitchens` - Get all approved kitchens
- `POST /api/kitchens/register` - Register new kitchen
- `GET /api/admin/kitchens/pending` - Get pending approvals (Admin only)
- `PUT /api/admin/kitchens/:id/approve` - Approve kitchen (Admin only)

## 🎯 Core Functionalities

### Order Flow
1. Customer browses dishes from various kitchens
2. Adds items to cart with quantity selection
3. Applies promo code (optional)
4. Provides delivery address
5. Places order with payment method selection
6. Receives real-time order status updates
7. Tracks delivery on map
8. Receives order and can leave review

### Kitchen Workflow
1. Kitchen partner registers and awaits admin approval
2. Once approved, adds menu items with details
3. Receives real-time notifications for new orders
4. Updates order status (Confirmed → Preparing → Out for Delivery → Delivered)
5. Monitors revenue and performance analytics
6. Manages dish availability

### Admin Operations
1. Reviews and approves/rejects kitchen applications
2. Monitors platform-wide analytics
3. Creates and manages promo codes
4. Oversees user and kitchen activities
5. Tracks revenue and growth metrics

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt encryption for passwords
- **CORS Protection**: Configured cross-origin resource sharing
- **Helmet**: Security headers for Express
- **Input Validation**: Zod schema validation on all inputs
- **Role-based Access**: Protected routes based on user roles
- **SQL Injection Prevention**: Prisma ORM parameterized queries

## 🌟 Advanced Features

### 1. Group Ordering
- Create shared order sessions
- Invite friends via unique code
- Collaborative cart management
- Split payment options

### 2. Chat Support
- Real-time customer-kitchen messaging
- Order-specific conversations
- Message history

### 3. Notification System
- Real-time push notifications
- Order status updates
- Promotional alerts
- Achievement unlocks

## 📊 Performance Optimizations

- **Lazy Loading**: Code splitting for faster initial load
- **Image Optimization**: Compressed images with lazy loading
- **Caching**: Strategic caching of API responses
- **Database Indexing**: Optimized queries with Prisma
- **Real-time Updates**: Efficient Socket.IO event handling

## 🐛 Known Issues & Future Enhancements

### Planned Features
- Payment gateway integration (Stripe/Razorpay)
- Mobile app (React Native)
- Advanced search with filters
- Subscription plans for customers
- Kitchen analytics export
- Multi-language support
- Dark mode theme

## 📝 Development Notes

### Environment Variables

**Backend (.env):**
```
PORT=3000
DATABASE_URL=mongodb+srv://...
JWT_SECRET=your_secret_key
FRONTEND_ORIGIN=http://localhost:5173
```

**Frontend (.env):**
```
VITE_API_URL=http://localhost:3000
```

### Database Management
```bash
# Generate Prisma client
npx prisma generate

# Push schema changes
npx prisma db push

# View database in Prisma Studio
npx prisma studio
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is developed for educational purposes.

## 👥 Team

- **Developer**: [Your Name]
- **Project Type**: AI-Enabled Cloud Kitchen Food Delivery Platform
- **Institution**: [Your Institution]

## 📞 Support

For issues and questions:
- Create an issue in the repository
- Contact: [Your Email]

---

**Built with ❤️ using React, Node.js, and MongoDB**
