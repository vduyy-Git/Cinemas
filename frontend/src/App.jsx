import { BrowserRouter, Routes, Route } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { MainLayout } from "./layouts/MainLayout";
import { HomePage } from "./pages/HomePage";
import { AuthPage } from "./pages/AuthPage";
import { WatchPage } from "./pages/WatchPage";
import { AccountPage } from "./pages/AccountPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { AdminPage } from "./pages/AdminPage";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { SearchPage } from "./pages/SearchPage";
import { MovieListingPage } from "./pages/MovieListingPage";
import { MovieDetailPage } from "./pages/MovieDetailPage";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Toaster theme="dark" position="top-right" richColors />
          <Routes>
            <Route
              path="/"
              element={
                <MainLayout>
                  <HomePage />
                </MainLayout>
              }
            />
            <Route path="/watch/:slug" element={<WatchPage />} />
            <Route path="/movies/:slug" element={<MovieDetailPage />} />
            <Route path="/tim-kiem" element={<MainLayout><SearchPage /></MainLayout>} />
            <Route path="/the-loai/:slug" element={<MainLayout><MovieListingPage /></MainLayout>} />
            <Route path="/phim-bo" element={<MainLayout><MovieListingPage typeSlug="phim-bo" /></MainLayout>} />
            <Route path="/phim-le" element={<MainLayout><MovieListingPage typeSlug="phim-le" /></MainLayout>} />
            <Route path="/hoat-hinh" element={<MainLayout><MovieListingPage typeSlug="hoat-hinh" /></MainLayout>} />
            <Route path="/tv-shows" element={<MainLayout><MovieListingPage typeSlug="tv-shows" /></MainLayout>} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/account" element={<ProtectedRoute><MainLayout><AccountPage /></MainLayout></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
