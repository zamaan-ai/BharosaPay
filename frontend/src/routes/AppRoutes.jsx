import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/auth/ProtectedRoute.jsx';
import MainLayout from '../layouts/MainLayout.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import HomePage from '../pages/HomePage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import RegisterPage from '../pages/RegisterPage.jsx';
import TrustDropDemoPage from '../pages/TrustDropDemoPage.jsx';
import SellerHubPage from '../pages/SellerHubPage.jsx';
import BuyerEscrowPage from '../pages/BuyerEscrowPage.jsx';
import CourierPortalPage from '../pages/CourierPortalPage.jsx';

/**
 * BharosaPay Application Routes
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="demo" element={<TrustDropDemoPage />} />
        <Route path="seller" element={<SellerHubPage />} />
        <Route path="buyer" element={<BuyerEscrowPage />} />
        <Route path="pay/:orderId" element={<BuyerEscrowPage />} />
        <Route path="order/:orderId" element={<BuyerEscrowPage />} />
        <Route path="courier" element={<CourierPortalPage />} />
        <Route path="courier/:orderId" element={<CourierPortalPage />} />

        {/* Auth & Account */}
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route
          path="dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
