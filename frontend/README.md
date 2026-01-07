# CloudKitchen Frontend

React-based frontend application for the CloudKitchen food delivery platform.

## 🚀 Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **State Management**: React Context API
- **UI Components**: Radix UI primitives
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation
- **Notifications**: Sonner
- **Charts**: Recharts
- **Maps**: React Leaflet
- **Real-time**: Socket.IO Client

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # Base UI components (buttons, inputs, cards, etc.)
│   │   ├── promo/          # Promo code components
│   │   ├── recommendations/ # AI recommendation components
│   │   ├── favorites/      # Favorites management
│   │   └── ...
│   ├── pages/              # Page components
│   │   ├── HomePage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── CartPage.tsx
│   │   ├── OrderStatusPage.tsx
│   │   ├── FavoritesPage.tsx
│   │   ├── EnhancedKitchenDashboard.tsx
│   │   ├── AdminDashboardPage.tsx
│   │   └── ...
│   ├── context/            # React Context providers
│   │   └── AuthContext.tsx
│   ├── services/           # API service layer
│   │   ├── api.ts
│   │   └── socket.ts
│   ├── utils/              # Utility functions
│   ├── types/              # TypeScript type definitions
│   ├── hooks/              # Custom React hooks
│   ├── admin/              # Admin-specific components
│   └── App.tsx             # Main application component
├── public/                 # Static assets
├── index.html
├── vite.config.ts
├── tailwind.config.js
└── package.json
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Navigate to frontend directory**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Create a `.env` file in the frontend directory:
```env
VITE_API_URL=http://localhost:3000
```

4. **Start development server**
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The production build will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## 🎨 Key Features

### Customer Features
- **Browse Kitchens & Dishes**: Explore food from multiple cloud kitchens
- **AI Recommendations**: Personalized dish suggestions based on order history
- **Favorites**: Save favorite dishes for quick access
- **Shopping Cart**: Add items with quantity selection
- **Promo Codes**: Apply discount codes at checkout
- **Order Tracking**: Real-time order status updates with map
- **Order History**: View past orders
- **Multiple Addresses**: Manage delivery addresses
- **Reviews**: Rate dishes and kitchens

### Kitchen Dashboard
- **Order Management**: View and update order status
- **Menu Management**: Add, edit, and manage dishes
- **Analytics**: Revenue tracking and performance metrics
- **Real-time Notifications**: Instant alerts for new orders

### Admin Dashboard
- **Kitchen Approval**: Review and approve kitchen applications
- **Platform Analytics**: Monitor overall platform performance
- **Promo Code Management**: Create and manage promotional campaigns
- **User Management**: Oversee customers and kitchen partners

## 🔐 Authentication

The app uses JWT-based authentication with role-based access control:
- **Customer**: Browse, order, track deliveries
- **Kitchen**: Manage menu and orders
- **Admin**: Platform administration

## 📡 API Integration

All API calls are centralized in `src/services/api.ts`:

```typescript
import { api } from './services/api';

// Example usage
const dishes = await api.get('/dishes');
const order = await api.post('/orders', orderData);
```

## 🔄 Real-time Updates

Socket.IO is used for real-time features:
- Order status updates
- New order notifications for kitchens
- Live delivery tracking

## 🎯 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🌐 Routing

Main routes:
- `/` - Homepage (browse kitchens and dishes)
- `/login` - Customer/Kitchen login
- `/admin/login` - Admin login
- `/cart` - Shopping cart
- `/checkout` - Checkout process
- `/orders` - Order history
- `/orders/:id` - Order tracking
- `/favorites` - Saved dishes
- `/kitchen/dashboard` - Kitchen management
- `/admin/dashboard` - Admin panel

## 🎨 Styling

The app uses Tailwind CSS for styling with a custom design system:
- Consistent color palette
- Responsive design
- Dark mode support (planned)
- Smooth animations with Framer Motion

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop (1024px+)
- Tablet (768px - 1023px)
- Mobile (< 768px)

## 🔧 Development Tips

### Adding New Components

1. Create component in `src/components/`
2. Use TypeScript for type safety
3. Follow existing naming conventions
4. Export from component file

### Adding New Pages

1. Create page component in `src/pages/`
2. Add route in `App.tsx`
3. Add navigation links as needed

### API Integration

1. Add API functions in `src/services/api.ts`
2. Use TypeScript interfaces for request/response types
3. Handle errors appropriately

## 🐛 Common Issues

### Port Already in Use
If port 5173 is already in use:
```bash
# Kill the process using the port
npx kill-port 5173

# Or change the port in vite.config.ts
```

### API Connection Issues
- Ensure backend is running on port 3000
- Check VITE_API_URL in .env file
- Verify CORS settings in backend

## 📦 Dependencies

### Core Dependencies
- react, react-dom - UI library
- react-router-dom - Routing
- socket.io-client - Real-time communication
- framer-motion - Animations
- recharts - Charts and analytics
- react-leaflet - Maps

### UI Components
- @radix-ui/* - Accessible UI primitives
- lucide-react - Icons
- sonner - Toast notifications

### Form Handling
- react-hook-form - Form management
- zod - Schema validation

## 🚀 Performance Optimizations

- Code splitting with React.lazy()
- Image lazy loading
- Memoization with React.memo()
- Optimized re-renders with useCallback/useMemo

## 📄 License

This project is for educational purposes.

---

**Built with ❤️ using React and TypeScript**
