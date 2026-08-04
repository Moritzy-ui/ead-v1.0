import { useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header } from '@/components/header/Header';
import { Footer } from '@/components/footer/Footer';
import { getDishById } from '@/api/recipes';
import { AiChefWidget } from '@/features/ai/AiChefWidget';
import { useDishes } from '@/hooks/useDishes';
import { Dish } from '@/types/dish';

function AiChefLayer() {
  const location = useLocation();
  const { i18n } = useTranslation();
  const { dishes } = useDishes('');
  const [currentDish, setCurrentDish] = useState<Dish | null>(null);
  const isStudioRoute = location.pathname === '/auth' || location.pathname.startsWith('/account');

  const currentDishId = useMemo(() => {
    const match = location.pathname.match(/^\/dish\/([^/]+)/);
    return match?.[1] ?? null;
  }, [location.pathname]);

  useEffect(() => {
    let cancelled = false;

    if (!currentDishId) {
      setCurrentDish(null);
      return;
    }

    const loadedDish = dishes.find(dish => dish.id === currentDishId);
    if (loadedDish) {
      setCurrentDish(loadedDish);
      return;
    }

    getDishById(currentDishId).then(dish => {
      if (!cancelled) setCurrentDish(dish);
    });

    return () => {
      cancelled = true;
    };
  }, [currentDishId, dishes]);

  if (isStudioRoute) return null;

  return (
    <AiChefWidget
      dishes={dishes}
      currentDish={currentDish}
      locale={i18n.language}
    />
  );
}

export function Layout() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AiChefLayer />
    </div>
  );
}
