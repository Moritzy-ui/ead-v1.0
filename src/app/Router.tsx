import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Layout } from './Layout';
import { Loader2 } from 'lucide-react';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';

const Home       = lazy(() => import('@/pages/Home').then(m => ({ default: m.Home })));
const DishDetail = lazy(() => import('@/pages/DishDetail').then(m => ({ default: m.DishDetail })));
const About      = lazy(() => import('@/pages/About').then(m => ({ default: m.About })));
const Calculator = lazy(() => import('@/pages/Calculator').then(m => ({ default: m.Calculator })));
const Auth        = lazy(() => import('@/pages/Auth').then(m => ({ default: m.Auth })));
const Account     = lazy(() => import('@/pages/Account').then(m => ({ default: m.Account })));
const RecipeEditor = lazy(() => import('@/pages/RecipeEditor').then(m => ({ default: m.RecipeEditor })));

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="animate-spin text-brand-500" size={48} />
    </div>
  );
}

export function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route element={<Layout />}>
          <Route path="/"            element={<Home />} />
          <Route path="/dish/:id"    element={<DishDetail />} />
          <Route path="/about"       element={<About />} />
          <Route path="/calculator"  element={<Calculator />} />
          <Route
            path="/account"
            element={<ProtectedRoute><Account /></ProtectedRoute>}
          />
          <Route
            path="/account/recipes/new"
            element={<ProtectedRoute><RecipeEditor /></ProtectedRoute>}
          />
          <Route
            path="/account/recipes/:id/edit"
            element={<ProtectedRoute><RecipeEditor /></ProtectedRoute>}
          />
        </Route>
      </Routes>
    </Suspense>
  );
}
