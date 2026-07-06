import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { PageSpinner } from '@/components/ui/Spinner';
import { LoginPage } from '@/pages/auth/LoginPage';
import { ProtectedRoute } from './ProtectedRoute';

const SuperAdminLayout     = lazy(() => import('@/pages/super-admin/SuperAdminLayout'));
const SADashboardPage      = lazy(() => import('@/pages/super-admin/DashboardPage'));
const UsersManagementPage  = lazy(() => import('@/pages/super-admin/UsersManagementPage'));
const SAPackagesPage       = lazy(() => import('@/pages/super-admin/PackagesPage'));
const SAAssignPage         = lazy(() => import('@/pages/super-admin/AssignPackagePage'));
const SAPricingPage        = lazy(() => import('@/pages/super-admin/PricingPage'));
const DashboardPage    = lazy(() => import('@/pages/dashboard/DashboardPage'));
const PosPage          = lazy(() => import('@/pages/pos/PosPage'));
const InventoryPage       = lazy(() => import('@/pages/inventory/InventoryPage'));
const ProductDetailPage   = lazy(() => import('@/pages/inventory/ProductDetailPage'));
const CustomersPage       = lazy(() => import('@/pages/customers/CustomersPage'));
const CustomerDetailPage  = lazy(() => import('@/pages/customers/CustomerDetailPage'));
const PurchasesPage       = lazy(() => import('@/pages/purchases/PurchasesPage'));
const ReceiveGoodsPage    = lazy(() => import('@/pages/purchases/ReceiveGoodsPage'));
const SuppliersPage       = lazy(() => import('@/pages/purchases/SuppliersPage'));
const PurchaseHistoryPage = lazy(() => import('@/pages/purchases/PurchaseHistoryPage'));
const ReportsPage      = lazy(() => import('@/pages/reports/ReportsPage'));
const UsersPage        = lazy(() => import('@/pages/users/UsersPage'));
const EmployeesPage       = lazy(() => import('@/pages/employees/EmployeesPage'));
const EmployeeDetailPage  = lazy(() => import('@/pages/employees/EmployeeDetailPage'));
const SalesHistoryPage = lazy(() => import('@/pages/sales/SalesHistoryPage'));
const FinancePage           = lazy(() => import('@/pages/finance/FinancePage'));
const BarcodePage           = lazy(() => import('@/pages/barcodes/BarcodePage'));
const NotificationsPage     = lazy(() => import('@/pages/notifications/NotificationsPage'));
const ReceivablesPage        = lazy(() => import('@/pages/receivables/ReceivablesPage'));
const ReceivableDetailPage   = lazy(() => import('@/pages/receivables/ReceivableDetailPage'));
const SettingsPage             = lazy(() => import('@/pages/settings/SettingsPage'));
const NotificationSettingsPage = lazy(() => import('@/pages/settings/NotificationSettingsPage'));
const PaymentSettingsPage      = lazy(() => import('@/pages/settings/PaymentSettingsPage'));
const StockSettingsPage        = lazy(() => import('@/pages/settings/StockSettingsPage'));

const Lazy = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<PageSpinner />}>{children}</Suspense>
);

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/super-admin',
    element: <Lazy><SuperAdminLayout /></Lazy>,
    children: [
      { index: true, element: <Navigate to="/super-admin/dashboard" replace /> },
      { path: 'dashboard', element: <Lazy><SADashboardPage /></Lazy> },
      { path: 'users',    element: <Lazy><UsersManagementPage /></Lazy> },
      { path: 'packages', element: <Lazy><SAPackagesPage /></Lazy> },
      { path: 'assign',   element: <Lazy><SAAssignPage /></Lazy> },
      { path: 'pricing',  element: <Lazy><SAPricingPage /></Lazy> },
    ],
  },
  {
    element: <ProtectedRoute><AppShell /></ProtectedRoute>,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard',  element: <Lazy><DashboardPage /></Lazy> },
      { path: 'pos',        element: <Lazy><PosPage /></Lazy> },
      { path: 'inventory',         element: <Lazy><InventoryPage /></Lazy> },
      { path: 'inventory/:sku',   element: <Lazy><ProductDetailPage /></Lazy> },
      { path: 'customers',       element: <Lazy><CustomersPage /></Lazy> },
      { path: 'customers/:id',  element: <Lazy><CustomerDetailPage /></Lazy> },
      { path: 'purchases',           element: <Lazy><PurchasesPage /></Lazy> },
      { path: 'purchases/receive',   element: <Lazy><ReceiveGoodsPage /></Lazy> },
      { path: 'purchases/suppliers', element: <Lazy><SuppliersPage /></Lazy> },
      { path: 'purchases/history',   element: <Lazy><PurchaseHistoryPage /></Lazy> },
      { path: 'reports',    element: <Lazy><ReportsPage /></Lazy> },
      { path: 'users',      element: <Lazy><UsersPage /></Lazy> },
      { path: 'sales',       element: <Lazy><SalesHistoryPage /></Lazy> },
      { path: 'finance',         element: <Lazy><FinancePage /></Lazy> },
      { path: 'barcodes',        element: <Lazy><BarcodePage /></Lazy> },
      { path: 'notifications',   element: <Lazy><NotificationsPage /></Lazy> },
      { path: 'receivables',      element: <Lazy><ReceivablesPage /></Lazy> },
      { path: 'receivables/:id', element: <Lazy><ReceivableDetailPage /></Lazy> },
      { path: 'employees',        element: <Lazy><EmployeesPage /></Lazy> },
      { path: 'employees/:id',   element: <Lazy><EmployeeDetailPage /></Lazy> },
      { path: 'settings',               element: <Lazy><SettingsPage /></Lazy> },
      { path: 'settings/notifications', element: <Lazy><NotificationSettingsPage /></Lazy> },
      { path: 'settings/payment',       element: <Lazy><PaymentSettingsPage /></Lazy> },
      { path: 'settings/stock',         element: <Lazy><StockSettingsPage /></Lazy> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
