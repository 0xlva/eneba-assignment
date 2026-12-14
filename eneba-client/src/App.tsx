import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import CheckoutLayout from "./components/layout/CheckoutLayout";
import AuthLayout from "./components/auth/AuthLayout";
import HomePage from "./pages/HomePage";
import StorePage from "./pages/StorePage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import FavouritesPage from "./pages/FavouritesPage";

const RequireAuth: React.FC<{ children: React.ReactElement }> = ({
  children,
}) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
};

// Keeps old /auth links working
function AuthRedirect() {
  const { state } = useLocation();
  return <Navigate to="/login" state={state} replace />;
}

// Pages with navbar and footer
function MainLayout() {
  return (
    <>
      <Navbar />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

// Centered width for every page except the home page
function PageContainer() {
  return (
    <div className="max-w-page mx-auto px-4 py-6">
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-eneba-primary text-white">
            <Routes>
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>
              <Route path="/auth" element={<AuthRedirect />} />

              {/* Cart and payment use their own step header */}
              <Route element={<CheckoutLayout />}>
                <Route path="/cart" element={<CartPage />} />
                <Route
                  path="/checkout"
                  element={
                    <RequireAuth>
                      <CheckoutPage />
                    </RequireAuth>
                  }
                />
              </Route>

              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />

                <Route element={<PageContainer />}>
                  <Route path="/store" element={<StorePage />} />
                  <Route
                    path="/favourites"
                    element={
                      <div className="max-w-page mx-auto px-4 py-6">
                        <FavouritesPage />
                      </div>
                    }
                  />
                  <Route path="/product/:slug" element={<ProductPage />} />
                  <Route
                    path="/orders"
                    element={
                      <RequireAuth>
                        <OrdersPage />
                      </RequireAuth>
                    }
                  />
                </Route>
              </Route>
            </Routes>
          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
