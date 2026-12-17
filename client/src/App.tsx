import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { LoadingState } from "./components/common/loading-state";
import { AuthProvider } from "./context/auth-context";
import AppLayout from "./layout/app-layout";
import LoginPage from "./pages/auth/login-page";
import RegisterPage from "./pages/auth/register-page";
import SettingsPage from "./pages/settings/settings-page";
import NotFoundPage from "./pages/shared/not-found-page";
import { ProtectedRoute } from "./routes/protected-route";

const DashboardPage = lazy(() => import("./pages/dashboard/dashboard-page"));
const ResourcesPage = lazy(() => import("./pages/resources/resources-page"));
const ResourceDetailsPage = lazy(() => import("./pages/resources/resource-details-page"));
const ResourceFormPage = lazy(() => import("./pages/resources/resource-form-page"));
const BudgetsPage = lazy(() => import("./pages/budgets/budgets-page"));
const AlertsPage = lazy(() => import("./pages/alerts/alerts-page"));
const RecommendationsPage = lazy(() => import("./pages/recommendations/recommendations-page"));

export default function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<div className="min-h-screen bg-ink px-6 py-10"><LoadingState label="Loading workspace" /></div>}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/resources/new" element={<ResourceFormPage />} />
              <Route path="/resources/:id" element={<ResourceDetailsPage />} />
              <Route path="/resources/:id/edit" element={<ResourceFormPage />} />
              <Route path="/budgets" element={<BudgetsPage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/recommendations" element={<RecommendationsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}
