import type { ComponentType } from "react";
import { createBrowserRouter } from "react-router-dom";

/**
 * The admin area is only ever used by the store owner, so its code is split
 * into separate chunks and fetched on demand instead of shipping to every
 * shopper's first page load.
 */
const adminLayout = async () => ({ Component: (await import("@/components/layout/admin-layout")).AdminLayout });
const adminPage = (load: () => Promise<Record<string, unknown>>, exportName: string) => async () => ({
  Component: (await load())[exportName] as ComponentType,
});
import { RootLayout } from "@/components/layout/root-layout";
import { ProtectedRoute } from "@/components/layout/protected-route";
import { AdminRoute } from "@/components/layout/admin-route";
import { CatalogPage } from "@/pages/catalog-page";
import { ProductDetailPage } from "@/pages/product-detail-page";
import { LoginPage } from "@/pages/login-page";
import { RegisterPage } from "@/pages/register-page";
import { CartPage } from "@/pages/cart-page";
import { CheckoutPage } from "@/pages/checkout-page";
import { LibraryPage } from "@/pages/library-page";
import { WishlistPage } from "@/pages/wishlist-page";
import { HomePage } from "@/pages/home-page";
import { CategoriesPage } from "@/pages/categories-page";
import { ContactPage } from "@/pages/contact-page";
import { AccountPage } from "@/pages/account-page";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/browse", element: <CatalogPage /> },
      { path: "/categories", element: <CategoriesPage /> },
      { path: "/contact", element: <ContactPage /> },
      { path: "/account", element: <AccountPage /> },
      { path: "/products/:slug", element: <ProductDetailPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/cart", element: <CartPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/checkout", element: <CheckoutPage /> },
          { path: "/library", element: <LibraryPage /> },
          { path: "/wishlist", element: <WishlistPage /> },
        ],
      },
      {
        element: <AdminRoute />,
        children: [
          {
            path: "/admin",
            lazy: adminLayout,
            children: [
              { index: true, lazy: adminPage(() => import("@/pages/admin/admin-dashboard-page"), "AdminDashboardPage") },
              { path: "products", lazy: adminPage(() => import("@/pages/admin/admin-products-page"), "AdminProductsPage") },
              { path: "orders", lazy: adminPage(() => import("@/pages/admin/admin-orders-page"), "AdminOrdersPage") },
              { path: "customers", lazy: adminPage(() => import("@/pages/admin/admin-customers-page"), "AdminCustomersPage") },
              { path: "coupons", lazy: adminPage(() => import("@/pages/admin/admin-coupons-page"), "AdminCouponsPage") },
            ],
          },
        ],
      },
    ],
  },
]);
