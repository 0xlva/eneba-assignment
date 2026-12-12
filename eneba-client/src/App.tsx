import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/layout/Navbar";
import HomePage from "./pages/HomePage";
import StorePage from "./pages/StorePage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import AuthPage from "./pages/AuthPage";
import Footer from "./components/layout/Footer";

const RequireAuth: React.FC<{ children: React.ReactElement }> = ({
  children,
}) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }
  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-eneba-primary text-white">
            <Navbar />

            {/* Full-width */}
            <main className="flex-1 w-full">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route
                  path="/store"
                  element={
                    <div className="max-w-page mx-auto px-4 py-6">
                      <StorePage />
                    </div>
                  }
                />
                <Route
                  path="/product/:slug"
                  element={
                    <div className="max-w-page mx-auto px-4 py-6">
                      <ProductPage />
                    </div>
                  }
                />
                <Route
                  path="/cart"
                  element={
                    <div className="max-w-page mx-auto px-4 py-6">
                      <CartPage />
                    </div>
                  }
                />
                <Route
                  path="/auth"
                  element={
                    <div className="max-w-page mx-auto px-4 py-6">
                      <AuthPage />
                    </div>
                  }
                />
                <Route
                  path="/checkout"
                  element={
                    <RequireAuth>
                      <div className="max-w-page mx-auto px-4 py-6">
                        <CheckoutPage />
                      </div>
                    </RequireAuth>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <RequireAuth>
                      <div className="max-w-page mx-auto px-4 py-6">
                        <OrdersPage />
                      </div>
                    </RequireAuth>
                  }
                />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
