import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';
import AdminRoute from './AdminRoute';
import AppLayout from '../components/layout/AppLayout';
import AdminLayout from '../components/layout/AdminLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { isChunkLoadError, reloadOnceForChunkError } from '../components/common/ErrorBoundary';

const lazyWithRetry = (importer) =>
  lazy(() =>
    importer().catch((error) => {
      if (isChunkLoadError(error) && reloadOnceForChunkError()) {
        return new Promise(() => {});
      }
      throw error;
    })
  );

// Lazy-loaded public marketing pages
const HomePage = lazyWithRetry(() => import('../pages/home/HomePage'));
const AboutPage = lazyWithRetry(() => import('../pages/public/AboutPage'));
const ServicesPage = lazyWithRetry(() => import('../pages/public/ServicesPage'));
const SecurityPage = lazyWithRetry(() => import('../pages/public/SecurityPage'));
const ContactPage = lazyWithRetry(() => import('../pages/public/ContactPage'));

// Lazy-loaded auth pages
const LoginPage = lazyWithRetry(() => import('../pages/auth/LoginPage'));
const RegisterPage = lazyWithRetry(() => import('../pages/auth/RegisterPage'));
const VerifyEmailPage = lazyWithRetry(() => import('../pages/auth/VerifyEmailPage'));
const ForgotPasswordPage = lazyWithRetry(() => import('../pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazyWithRetry(() => import('../pages/auth/ResetPasswordPage'));

// Lazy-loaded customer banking pages
const DashboardPage = lazyWithRetry(() => import('../pages/dashboard/DashboardPage'));
const AccountsPage = lazyWithRetry(() => import('../pages/accounts/AccountsPage'));
const TransferPage = lazyWithRetry(() => import('../pages/transfers/TransferPage'));
const BeneficiariesPage = lazyWithRetry(() => import('../pages/beneficiaries/BeneficiariesPage'));
const TransactionsPage = lazyWithRetry(() => import('../pages/transactions/TransactionsPage'));
const StatementsPage = lazyWithRetry(() => import('../pages/statements/StatementsPage'));
const NotificationsPage = lazyWithRetry(() => import('../pages/notifications/NotificationsPage'));
const ProfilePage = lazyWithRetry(() => import('../pages/profile/ProfilePage'));

// AI & Advisory & Support
const AIAssistantPage = lazyWithRetry(() => import('../pages/ai/AIAssistantPage'));
const AIAnalyticsPage = lazyWithRetry(() => import('../pages/ai/AIAnalyticsPage'));
const AISavingsPage = lazyWithRetry(() => import('../pages/ai/AISavingsPage'));
const SupportPage = lazyWithRetry(() => import('../pages/support/SupportPage'));

// Lazy-loaded admin pages
const AdminDashboardPage = lazyWithRetry(() => import('../pages/admin/AdminDashboardPage'));
const AdminUsersPage = lazyWithRetry(() => import('../pages/admin/AdminUsersPage'));

const NotFoundPage = lazyWithRetry(() => import('../pages/NotFoundPage'));

export const AppRoutes = () => {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen message="Loading CoinCraft portal..." />}>
      <Routes>
        {/* Public Marketing & Informational Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/security" element={<SecurityPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Public Authentication Routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <RegisterPage />
            </PublicRoute>
          }
        />
        <Route
          path="/verify-email"
          element={
            <PublicRoute>
              <VerifyEmailPage />
            </PublicRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicRoute>
              <ForgotPasswordPage />
            </PublicRoute>
          }
        />
        <Route
          path="/reset-password"
          element={
            <PublicRoute>
              <ResetPasswordPage />
            </PublicRoute>
          }
        />

        {/* Protected Customer Banking Routes */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/accounts" element={<AccountsPage />} />
          <Route path="/transfer" element={<TransferPage />} />
          <Route path="/beneficiaries" element={<BeneficiariesPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/statements" element={<StatementsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/ai-assistant" element={<AIAssistantPage />} />
          <Route path="/analytics" element={<AIAnalyticsPage />} />
          <Route path="/savings" element={<AISavingsPage />} />
          <Route path="/support" element={<SupportPage />} />
        </Route>

        {/* Protected Administrative Routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="users" element={<AdminUsersPage />} />
        </Route>

        {/* 404 Catch-All Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
