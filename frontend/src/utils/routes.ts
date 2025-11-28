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
import { ProfilePage } from "../pages/ProfilePage";
import { EnhancedKitchenDashboard } from "../pages/EnhancedKitchenDashboard";
import { AdminDashboardPage } from "../pages/AdminDashboardPage";
import { AdminLoginPage } from "../pages/AdminLoginPage";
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
      { path: "profile", Component: ProfilePage },
      { path: "kitchen", Component: EnhancedKitchenDashboard },
      { path: "admin/login", Component: AdminLoginPage },
      { path: "admin", Component: AdminDashboardPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);