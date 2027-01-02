import { QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense, useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { AuthProvider, ForgotPasswordPage, LoginPage, RequireMember } from '../features/auth';
import { LoadingState } from '../components/ui/states';
import { isDebug } from '../lib/debug';
import { HolidaysPage } from '../features/holidays';
import { NotificationsPage } from '../features/notifications';
import { ProposalDetailPage, ProposalsPage } from '../features/proposals';
import { ShoppingDetailPage, ShoppingPage } from '../features/shopping';
import { DishDetailPage, DishesPage } from '../features/dishes';
import { strings } from '../lib/strings';
import { CalendarRoute } from './CalendarRoute';
import { AppLayout } from './AppLayout';
import { MorePage } from './MorePage';
import { PlaceholderPage } from './PlaceholderPage';
import { createQueryClient } from './queryClient';

// Tách chunk: chỉ tải hoạt ảnh khi mở Rung rinh.
const GachaPage = lazy(() =>
  import('../features/gacha').then((feature) => ({ default: feature.GachaPage })),
);
const UiGallery = lazy(() => import('./UiGallery'));
// Nút thử bậc chỉ có khi chạy local (docs/06-giao-dien.md mục 7).
const GachaLab = import.meta.env.DEV
  ? lazy(() => import('../features/gacha/components/GachaLab'))
  : null;

export function App() {
  const [queryClient] = useState(createQueryClient);
  const { nav } = strings;
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <HashRouter>
          <Routes>
            <Route path="/dang-nhap" element={<LoginPage />} />
            {isDebug() && (
              <Route
                path="/ui"
                element={
                  <Suspense fallback={<LoadingState />}>
                    <UiGallery />
                  </Suspense>
                }
              />
            )}
            {isDebug() && GachaLab && (
              <Route
                path="/ui/rung-rinh"
                element={
                  <Suspense fallback={<LoadingState />}>
                    <GachaLab />
                  </Suspense>
                }
              />
            )}
            <Route path="/quen-mat-khau" element={<ForgotPasswordPage />} />
            <Route element={<RequireMember />}>
              <Route element={<AppLayout />}>
                <Route path="/lich" element={<CalendarRoute />} />
                <Route path="/mon-an" element={<DishesPage />} />
                <Route path="/mon-an/:id" element={<DishDetailPage />} />
                <Route path="/rung-rinh" element={<GachaPage />} />
                <Route path="/de-xuat" element={<ProposalsPage />} />
                <Route path="/de-xuat/:id" element={<ProposalDetailPage />} />
                <Route path="/can-mua" element={<ShoppingPage />} />
                <Route path="/can-mua/:id" element={<ShoppingDetailPage />} />
                <Route path="/thong-bao" element={<NotificationsPage />} />
                <Route path="/dashboard" element={<PlaceholderPage title={nav.dashboard} />} />
                <Route path="/ngay-le" element={<HolidaysPage />} />
                <Route path="/them" element={<MorePage />} />
                <Route path="*" element={<Navigate to="/lich" replace />} />
              </Route>
            </Route>
          </Routes>
        </HashRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
