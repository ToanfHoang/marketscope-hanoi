import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppLayout } from '@/components/layout/AppLayout';
import { AboutPage } from '@/pages/AboutPage';
import { BusinessAnalyticsPage } from '@/pages/BusinessAnalyticsPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DataManagementPage } from '@/pages/DataManagementPage';
import { DecisionSupportPage } from '@/pages/DecisionSupportPage';
import { MarketMapPage } from '@/pages/MarketMapPage';
import { PoiAnalyticsPage } from '@/pages/PoiAnalyticsPage';
import { PopulationAnalyticsPage } from '@/pages/PopulationAnalyticsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/map" element={<MarketMapPage />} />
            <Route path="/population" element={<PopulationAnalyticsPage />} />
            <Route path="/poi" element={<PoiAnalyticsPage />} />
            <Route path="/business" element={<BusinessAnalyticsPage />} />
            <Route path="/decision" element={<DecisionSupportPage />} />
            <Route path="/data" element={<DataManagementPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
