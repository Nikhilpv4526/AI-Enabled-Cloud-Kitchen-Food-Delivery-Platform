# CloudKitchen - Food Delivery Platform

A modern, feature-rich cloud kitchen food delivery application with separate dashboards for customers, kitchen partners, and administrators.

## 🚀 Features

### Customer Features
- 🏠 Browse cloud kitchens by cuisine type
- 🔍 Search kitchens and dishes with real-time filtering
- 🛒 Shopping cart with quantity management
- 📦 Order tracking with live status updates
- ⭐ View kitchen ratings and delivery times
- 📱 Fully responsive design (mobile & desktop)

### Kitchen Partner Features
- 👨‍🍳 Dedicated kitchen dashboard
- 📊 Real-time order management
- 📈 Revenue and performance analytics
- 📉 Peak hours insights
- 🔔 Order notifications
- ✅ Order status management (Pending → Preparing → Ready → Out for Delivery → Delivered)

### Admin Features
- 📊 Comprehensive analytics dashboard
- 💰 Revenue tracking and metrics
- 📋 Order management system
- 🏪 Kitchen management
- 📈 Charts and data visualization
- ⚙️ Settings and configuration

## 🎨 Design Features
- ✨ Smooth animations with Motion (Framer Motion)
- 🎭 Interactive UI elements with hover effects
- 🌈 Gradient backgrounds and modern styling
- 🎯 Orange accent color scheme (#FF6B35)
- 📱 Mobile-first responsive design
- 🔔 Toast notifications for user feedback
- 🎪 Loading skeletons and state management

## 📁 Project Structure

```
/
├── admin/                      # Separate Admin Dashboard
│   ├── AdminApp.tsx           # Admin app entry point
│   ├── routes.ts              # Admin routing
│   ├── components/
│   │   └── AdminLayout.tsx    # Admin sidebar layout
│   └── pages/
│       ├── AdminDashboard.tsx
│       ├── AdminOrders.tsx
│       ├── AdminKitchens.tsx
│       ├── AdminAnalytics.tsx
│       └── AdminSettings.tsx
├── components/
│   ├── ui/                    # ShadCN UI components
│   ├── Header.tsx
│   ├── KitchenCard.tsx
│   ├── DishCard.tsx
│   ├── OrderTimeline.tsx
│   ├── SearchBar.tsx
│   └── LoadingSkeleton.tsx
├── pages/
│   ├── LoginPage.tsx
│   ├── SignupPage.tsx
│   ├── KitchenSignupPage.tsx  # Kitchen partner registration
│   ├── HomePage.tsx
│   ├── KitchenMenuPage.tsx
│   ├── DishDetailPage.tsx
│   ├── CartPage.tsx
│   ├── OrderStatusPage.tsx
│   └── EnhancedKitchenDashboard.tsx
├── context/
│   └── AppContext.tsx         # Global state management
├── utils/
│   ├── routes.ts              # Main app routing
│   └── mockData.ts            # Sample data
└── App.tsx                    # Main app entry point
```

## 🔐 User Roles & Access

### 1. Customer Login
- **URL**: `/login`
- **Default role**: Customer
- **Access**: Browse kitchens, order food, track orders

### 2. Kitchen Partner
- **Registration**: Click "Have your own kitchen?" on login page
- **Redirect**: `/kitchen/signup` (Multi-step registration)
- **Dashboard**: `/kitchen`
- **Access**: Manage orders, view analytics, update order status

### 3. Admin
- **Login URL**: `/admin/login`
- **Dashboard**: `/admin`
- **Access**: Full system management, analytics, kitchen approval

## 🚀 How to Run

### Main Application (Customer + Kitchen Partner)
```bash
npm install
npm run dev
```
Access at: `http://localhost:5173`

### Admin Dashboard (Separate)
The admin dashboard is integrated into the main app but accessible via:
- URL: `http://localhost:5173/admin/login`
- Email: `admin@cloudkitchen.com`
- Password: `admin123` (or any password - mock authentication)

## 📱 Access Different Dashboards

### Customer Dashboard
1. Go to `/login`
2. Sign in with customer credentials
3. Browse kitchens and order food

### Kitchen Partner Dashboard
1. Go to `/login`
2. Click "Have your own kitchen?" button
3. Complete the 3-step registration:
   - **Step 1**: Personal information
   - **Step 2**: Kitchen details
   - **Step 3**: Business information
4. After approval, login with kitchen credentials
5. Access dashboard at `/kitchen`

### Admin Dashboard
1. Go to `/admin/login`
2. Sign in with admin credentials
3. Access full admin panel with:
   - Dashboard overview
   - Orders management
   - Kitchen management
   - Analytics & insights
   - Settings

## 🎯 Key Routes

| Route | Description |
|-------|-------------|
| `/` | Home - Browse cloud kitchens |
| `/login` | Customer login |
| `/signup` | Customer registration |
| `/kitchen/signup` | Kitchen partner registration (3 steps) |
| `/kitchen/:id/menu` | View kitchen menu |
| `/dish/:id` | Dish details |
| `/cart` | Shopping cart & checkout |
| `/order/:id` | Order tracking |
| `/kitchen` | Kitchen partner dashboard |
| `/admin/login` | Admin login |
| `/admin` | Admin dashboard |
| `/admin/orders` | Admin order management |
| `/admin/kitchens` | Admin kitchen management |
| `/admin/analytics` | Admin analytics |

## 🔧 Technologies Used

- **React** - UI framework
- **TypeScript** - Type safety
- **React Router** - Navigation
- **Motion (Framer Motion)** - Animations
- **Recharts** - Data visualization
- **Tailwind CSS** - Styling
- **ShadCN UI** - Component library
- **Sonner** - Toast notifications
- **Lucide React** - Icons

## 🎨 Component Library

### Reusable Components
- `<KitchenCard />` - Kitchen showcase with animations
- `<DishCard />` - Dish preview with add to cart
- `<OrderTimeline />` - Animated order status tracker
- `<SearchBar />` - Search with clear functionality
- `<Header />` - Responsive navigation
- `<LoadingSkeleton />` - Loading states

### UI Components (ShadCN)
- Button, Input, Label, Textarea
- Select, Switch, Tabs
- Table, Dialog, Sheet
- Toast notifications

## 📈 Future Enhancements

- [ ] Real-time order updates with WebSocket
- [ ] Payment gateway integration
- [ ] Customer reviews and ratings
- [ ] Favorites/Wishlist
- [ ] Order history
- [ ] Advanced filtering (price, rating, delivery time)
- [ ] Kitchen inventory management
- [ ] Staff management for kitchens
- [ ] Delivery partner tracking
- [ ] Push notifications
- [ ] Multi-language support
- [ ] Dark mode

## 🤝 Contributing

This is a demo application. Feel free to fork and customize for your needs.

## 📄 License

MIT License - Feel free to use this project for learning or commercial purposes.

---

Built with ❤️ for CloudKitchen
