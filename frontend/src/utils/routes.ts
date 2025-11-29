import { createBrowserRouter } from "react-router";
import { RootLayout } from "../components/layouts/RootLayout";
import { LoginPage } from "../pages/LoginPage";
import { SignupPage } from "../pages/SignupPage";
import { KitchenSignupPage } from "../pages/KitchenSignupPage";
import { HomePage } from "../pages/HomePage";
import { KitchenMenuPage } from "../pages/KitchenMenuPage";
import { DishDetailPage } from "../pages/DishDetailPage";
import { CartPage } from "../pages/CartPage";
import { OrderStatusPage } from "../pages/OrderStatusPage";
import { OrderHistoryPage } from "../pages/OrderHistoryPage";
import { FavoritesPage } from "../pages/FavoritesPage";
import { ProfilePage } from "../pages/ProfilePage";
import { EnhancedKitchenDashboard } from "../pages/EnhancedKitchenDashboard";
import { AdminDashboardPage } from "../pages/AdminDashboardPage";
import { AdminLoginPage } from "../pages/AdminLoginPage";
import { GamificationDashboard } from "../pages/GamificationDashboard";
import { GroupOrderPage } from "../pages/GroupOrderPage";
import { CustomerAnalyticsDashboard } from "../pages/CustomerAnalyticsDashboard";
import { NotFoundPage } from "../pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: HomePage },
      { path: "login", Component: LoginPage },
      { path: "signup", Component: SignupPage },
      { path: "kitchen/signup", Component: KitchenSignupPage },
      { path: "kitchen/:id/menu", Component: KitchenMenuPage },
      { path: "dish/:id", Component: DishDetailPage },
      { path: "cart", Component: CartPage },
      { path: "order/:id", Component: OrderStatusPage },
      { path: "orders", Component: OrderHistoryPage },
      { path: "favorites", Component: FavoritesPage },
      { path: "profile", Component: ProfilePage },
      { path: "kitchen", Component: EnhancedKitchenDashboard },
      { path: "rewards", Component: GamificationDashboard },
      { path: "group-order", Component: GroupOrderPage },
      { path: "group-order/:id", Component: GroupOrderPage },
      { path: "analytics", Component: CustomerAnalyticsDashboard },
      { path: "admin/login", Component: AdminLoginPage },
      { path: "admin", Component: AdminDashboardPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);