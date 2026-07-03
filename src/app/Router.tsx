import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Layout } from './Layout';
import { Loader2 } from 'lucide-react';

const Home       = lazy(() => import('@/pages/Home').then(m => ({ default: m.Home })));
const DishDetail = lazy(() => import('@/pages/DishDetail').then(m => ({ default: m.DishDetail })));
const About      = lazy(() => import('@/pages/About').then(m => ({ default: m.About })));
const Calculator = lazy(() => import('@/pages/Calculator').then(m => ({ default: m.Calculator })));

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
        <Route element={<Layout />}>
          <Route path="/"            element={<Home />} />
          <Route path="/dish/:id"    element={<DishDetail />} />
          <Route path="/about"       element={<About />} />
          <Route path="/calculator"  element={<Calculator />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
