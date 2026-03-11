/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AppLayout from './components/layout/AppLayout';

// Lazy load pages
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const Tasks = React.lazy(() => import('./pages/Tasks'));
const Products = React.lazy(() => import('./pages/Products'));
const RND = React.lazy(() => import('./pages/RND'));
const Resources = React.lazy(() => import('./pages/Resources'));
const Teambuilding = React.lazy(() => import('./pages/Teambuilding'));
const Timeline = React.lazy(() => import('./pages/Timeline'));
const Partners = React.lazy(() => import('./pages/Partners'));
const AIAssistant = React.lazy(() => import('./pages/AIAssistant'));
const NotFound = React.lazy(() => import('./pages/NotFound'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={
          <div className="flex items-center justify-center h-screen w-screen bg-slate-950">
            <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        }>
          <Routes>
            <Route path="/" element={<AppLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="tasks" element={<Tasks />} />
              <Route path="products" element={<Products />} />
              <Route path="rnd" element={<RND />} />
              <Route path="resources" element={<Resources />} />
              <Route path="teambuilding" element={<Teambuilding />} />
              <Route path="timeline" element={<Timeline />} />
              <Route path="partners" element={<Partners />} />
              <Route path="ai" element={<AIAssistant />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
