import { createBrowserRouter } from "react-router-dom";
import { AdminLayout } from "./components/AdminLayout";
import { AdminLoginPage } from "./pages/AdminLoginPage";
import { AdminDashboard } from "./pages/AdminDashboard";
import { AdminOrders } from "./pages/AdminOrders";
import { AdminKitchens } from "./pages/AdminKitchens";
import { AdminAnalytics } from "./pages/AdminAnalytics";
import { AdminSettings } from "./pages/AdminSettings";

export const adminRouter = createBrowserRouter([
  {
    path: "/admin/login",
    Component: AdminLoginPage,
  },
  {
    path: "/admin",
    Component: AdminLayout,
    children: [
      { index: true, Component: AdminDashboard },
      { path: "orders", Component: AdminOrders },
      { path: "kitchens", Component: AdminKitchens },
      { path: "analytics", Component: AdminAnalytics },
      { path: "settings", Component: AdminSettings },
    ],
  },
]);
