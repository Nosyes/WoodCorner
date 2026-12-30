import { QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense, useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { AuthProvider, ForgotPasswordPage, LoginPage, RequireMember } from '../features/auth';
import { LoadingState } from '../components/ui/states';
import { isDebug } from '../lib/debug';
import { HolidaysPage } from '../features/holidays';
import { CalendarPage } from '../features/menus';
import { DishDetailPage, DishesPage } from '../features/dishes';
import { strings } from '../lib/strings';
import { AppLayout } from './AppLayout';
import { MorePage } from './MorePage';
import { PlaceholderPage } from './PlaceholderPage';
import { createQueryClient } from './queryClient';

const UiGallery = lazy(() => import('./UiGallery'));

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
            <Route path="/quen-mat-khau" element={<ForgotPasswordPage />} />
            <Route element={<RequireMember />}>
              <Route element={<AppLayout />}>
                <Route path="/lich" element={<CalendarPage />} />
                <Route path="/mon-an" element={<DishesPage />} />
                <Route path="/mon-an/:id" element={<DishDetailPage />} />
                <Route path="/rung-rinh" element={<PlaceholderPage title={nav.gacha} />} />
                <Route path="/de-xuat/:id?" element={<PlaceholderPage title={nav.proposals} />} />
                <Route path="/can-mua/:id?" element={<PlaceholderPage title={nav.shopping} />} />
                <Route path="/thong-bao" element={<PlaceholderPage title={nav.notifications} />} />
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
