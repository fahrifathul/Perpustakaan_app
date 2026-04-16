import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { seedData } from "@/lib/storage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import BooksPage from "./pages/BooksPage";
import MembersPage from "./pages/MembersPage";
import TransactionsPage from "./pages/TransactionsPage";
import BorrowPage from "./pages/BorrowPage";
import MyLoansPage from "./pages/MyLoansPage";
import NotFound from "./pages/NotFound";
import { ReactNode } from "react";

// Seed data awal saat pertama kali
seedData();

const queryClient = new QueryClient();

// Proteksi route: harus login
function ProtectedRoute({ children, adminOnly }: { children: ReactNode; adminOnly?: boolean }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/books" element={<ProtectedRoute adminOnly><BooksPage /></ProtectedRoute>} />
            <Route path="/members" element={<ProtectedRoute adminOnly><MembersPage /></ProtectedRoute>} />
            <Route path="/transactions" element={<ProtectedRoute adminOnly><TransactionsPage /></ProtectedRoute>} />
            <Route path="/borrow" element={<ProtectedRoute><BorrowPage /></ProtectedRoute>} />
            <Route path="/my-loans" element={<ProtectedRoute><MyLoansPage /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
