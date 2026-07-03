import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Play, ChevronLeft, ChevronRight, ChevronDown, ArrowRight } from 'lucide-react';
import { Dish } from '@/types/dish';
import { Link } from 'react-router-dom';
import { SplitText } from '@/components/ui/SplitText';
import { VideoModal } from '@/features/video/VideoModal';

interface PremiumHeroProps {
  dishes: Dish[];
  onScrollToFilters: () => void;
}

// ─── Карусель: размеры карточки ───────────────────────────────────────────────
const CARD_W   = 112; // px (w-28 = 7rem)
const CARD_GAP = 16;  // px (gap-4 = 1rem)
const CARD_STEP = CARD_W + CARD_GAP; // шаг = 128px

// 7 видимых карточек: viewport = 7 * CARD_W + 6 * CARD_GAP
const VISIBLE = 7;
const VIEWPORT_W = VISIBLE * CARD_W + (VISIBLE - 1) * CARD_GAP; // 896px

// Цвета фоновых blobs
const BG_COLORS = [
  'from-orange-400/25 to-red-400/20',
  'from-purple-400/25 to-pink-400/20',
  'from-blue-400/25 to-cyan-400/20',
  'from-green-400/25 to-emerald-400/20',
  'from-yellow-400/25 to-orange-400/20',
  'from-rose-400/25 to-pink-400/20',
];

// Стиль карточки в зависимости от удалённости от центра
function cardStyle(dist: number) {
  if (dist === 0) return { opacity: 1,    scale: 1    };
  if (dist === 1) return { opacity: 0.65, scale: 0.88 };
  if (dist === 2) return { opacity: 0.45, scale: 0.80 };
  return           { opacity: 0.25, scale: 0.72 };
}

// ─── Компонент ────────────────────────────────────────────────────────────────
export function PremiumHero({ dishes, onScrollToFilters }: PremiumHeroProps) {
  const { t }                             = useTranslation();
  const [currentIndex, setCurrentIndex]   = useState(0);
  const [direction, setDirection]         = useState(0);
  const [viewportW, setViewportW]         = useState(VIEWPORT_W);
  const [videoOpen, setVideoOpen]         = useState(false);
  const wrapperRef                        = useRef<HTMLDivElement>(null);

  // Отслеживаем ширину viewport-обёртки для точного центрирования
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setViewportW(el.clientWidth));
    ro.observe(el);
    setViewportW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const goTo = (index: number) => {
    setDirection(index > currentIndex ? 1 : -1);
    setCurrentIndex(index);
  };
  const nextDish = () => goTo((currentIndex + 1) % dishes.length);
  const prevDish = () => goTo((currentIndex - 1 + dishes.length) % dishes.length);

  if (dishes.length === 0) return null;
  const currentDish = dishes[currentIndex];

  // Смещение трека: activeCard центрируется в viewport
  // trackX = -(currentIndex * CARD_STEP) + (viewportW/2 - CARD_W/2)
  const trackX = -currentIndex * CARD_STEP + (viewportW / 2 - CARD_W / 2);

  const displayedIngredients = currentDish.ingredients.slice(0, 8);
  const hasMore              = currentDish.ingredients.length > 8;

  return (
    <section className="relative h-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950">

      {/* ── Статичный фон кухни ──────────────────────────────────────── */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1556911220-bff31c812dba?w=1920&q=80"
          alt="Kitchen"
          className="w-full h-full object-cover opacity-40 dark:opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b
          from-transparent via-white/50 dark:via-zinc-950/50 to-white dark:to-zinc-950" />
      </div>

      {/* ── Контент ──────────────────────────────────────────────────── */}
      <div className="relative z-10 h-full flex flex-col">
        <div className="h-20" /> {/* spacer под header */}

        {/* ── 3-колоночная сетка ────────────────────────────────────── */}
        <div className="flex-1 max-w-[1500px] mx-auto w-full px-8
                        grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

          {/* LEFT: круглое блюдо (4 колонки) */}
          <div className="lg:col-span-4 relative flex items-center justify-center lg:justify-end">

            {/* Blob-фон */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`bg-${currentIndex}`}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.9, ease: 'easeInOut' }}
                className={`absolute w-[430px] h-[430px] rounded-full blur-[100px]
                            bg-gradient-to-br ${BG_COLORS[currentIndex % BG_COLORS.length]}`}
              />
            </AnimatePresence>

            {/* Блюдо */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`dish-${currentDish.id}`}
                initial={{ opacity: 0, scale: 0.5, rotate: direction * 25, x: direction * 100, y: 20 }}
                animate={{ opacity: 1, scale: 1, rotate: 0, x: 0, y: 0 }}
                exit={{ opacity: 0, scale: 0.6, rotate: -direction * 20, x: -direction * 80, y: 60 }}
                transition={{ duration: 0.8, ease: [0.34, 1.26, 0.64, 1] }}
                className="relative z-10 w-[340px] h-[340px] lg:w-[420px] lg:h-[420px]"
              >
                <img
                  src={currentDish.thumbnail}
                  alt={currentDish.name}
                  className="w-full h-full object-cover rounded-full
                             shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* CENTER: текст и кнопки (5 колонок) */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-start
                          text-center lg:text-left space-y-5 px-4">

            {/* Бейдж категории — по словам */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`cat-${currentDish.id}`}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold
                           uppercase tracking-widest border
                           bg-brand-500/10 text-brand-600 dark:text-brand-400 border-brand-500/20"
              >
                <SplitText
                  splitType="words"
                  delay={40}
                  duration={0.5}
                  from={{ opacity: 0, y: 15 }}
                  threshold={0}
                >
                  {currentDish.category}
                </SplitText>
              </motion.div>
            </AnimatePresence>

            {/* Заголовок блюда — по буквам */}
            <div className="overflow-hidden max-w-xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`title-${currentDish.id}`}
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <SplitText
                    tag="h1"
                    splitType="chars"
                    delay={35}
                    duration={0.6}
                    ease="power3.out"
                    from={{ opacity: 0, y: 40 }}
                    threshold={0}
                    className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl
                               font-extrabold text-zinc-900 dark:text-white leading-tight"
                  >
                    {currentDish.name}
                  </SplitText>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Кухня — по словам */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`area-${currentDish.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <SplitText
                  tag="p"
                  splitType="words"
                  delay={40}
                  duration={0.5}
                  from={{ opacity: 0, y: 15 }}
                  threshold={0}
                  className="text-lg text-zinc-600 dark:text-zinc-300 font-medium"
                >
                  {currentDish.area ? `${currentDish.area} Cuisine` : 'World Cuisine'}
                </SplitText>
              </motion.div>
            </AnimatePresence>

            {/* Кнопки — текст по словам */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap gap-3 justify-center lg:justify-start"
            >
              <Link
                to={`/dish/${currentDish.id}`}
                className="flex items-center gap-2 px-7 py-3.5 rounded-full
                           bg-brand-500 hover:bg-brand-600 text-white font-semibold
                           shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                <SplitText
                  splitType="words"
                  delay={20}
                  duration={0.4}
                  from={{ opacity: 0, y: 10 }}
                  threshold={0}
                >
                  {t('hero.cta')}
                </SplitText>
              </Link>
              {currentDish.youtube && (
                <button
                  onClick={() => setVideoOpen(true)}
                  className="group flex items-center gap-2 px-7 py-3.5 rounded-full
                             bg-white/10 dark:bg-black/10 backdrop-blur-md
                             border border-white/20 hover:border-brand-500/50
                             font-semibold shadow-lg hover:shadow-xl
                             transition-all hover:scale-105 text-zinc-900 dark:text-white"
                >
                  <Play size={18} className="group-hover:text-brand-500 transition-colors" />
                  <SplitText
                    splitType="words"
                    delay={20}
                    duration={0.4}
                    from={{ opacity: 0, y: 10 }}
                    threshold={0}
                  >
                    Play Video
                  </SplitText>
                </button>
              )}
            </motion.div>
          </div>

          {/* RIGHT: карточка ингредиентов (3 колонки) */}
          <div className="hidden lg:flex lg:col-span-3 justify-center items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={`ing-${currentDish.id}`}
                initial={{ opacity: 0, x: 60, scale: 0.92 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 60, scale: 0.92 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="w-full max-w-[300px] rounded-3xl p-6 shadow-2xl
                           bg-white/10 dark:bg-black/5 backdrop-blur-lg
                           border border-white/20 dark:border-white/10"
              >
                <h3 className="text-sm font-bold uppercase tracking-wider
                               text-zinc-500 dark:text-zinc-400 mb-4">
                  Ingredients
                </h3>
                <ul className="space-y-2.5 mb-4">
                  {displayedIngredients.map((ingredient, idx) => (
                    <motion.li
                      key={`${currentDish.id}-i${idx}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      className="flex items-start gap-2 text-sm text-zinc-700 dark:text-zinc-200"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 flex-shrink-0" />
                      <span className="leading-relaxed">{ingredient}</span>
                    </motion.li>
                  ))}
                </ul>
                {hasMore && (
                  <Link
                    to={`/dish/${currentDish.id}`}
                    className="flex items-center gap-1.5 text-xs font-semibold
                               text-brand-500 hover:text-brand-600 transition-colors group"
                  >
                    See more
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* ── BOTTOM: Center-Mode Carousel ─────────────────────────────── */}
        <div className="relative z-20 w-full pb-10">

          {/* Стрелки + трек карусели в одной строке */}
          <div className="flex items-center justify-center gap-4 px-8 mb-4">

            {/* Стрелка «назад» */}
            <button
              onClick={prevDish}
              className="flex-shrink-0 p-2.5 rounded-full
                         bg-white/10 dark:bg-black/10 backdrop-blur-md border border-white/20
                         shadow-md hover:shadow-lg hover:bg-white/20 dark:hover:bg-black/20
                         transition-all hover:scale-110"
              aria-label="Previous dish"
            >
              <ChevronLeft size={20} />
            </button>

            {/* ── Viewport карусели: ровно 7 карточек ── */}
            <div
              ref={wrapperRef}
              className="overflow-hidden flex-1"
              style={{ maxWidth: VIEWPORT_W }}
            >
              <motion.div
                /* Весь трек сдвигаем через animate.x — spring-плавно */
                className="flex"
                style={{ gap: CARD_GAP }}
                animate={{ x: trackX }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              >
                {dishes.map((dish, index) => {
                  const dist     = Math.abs(index - currentIndex);
                  const isActive = dist === 0;
                  const { opacity, scale } = cardStyle(dist);

                  return (
                    <motion.button
                      key={dish.id}
                      onClick={() => goTo(index)}
                      /* opacity + scale анимируются плавно через spring */
                      animate={{ opacity, scale }}
                      whileHover={{
                        scale: isActive ? 1.03 : Math.min(scale + 0.07, 0.95),
                        y: -5,
                      }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      className="relative flex-shrink-0 rounded-2xl overflow-hidden"
                      style={{ width: CARD_W, height: CARD_W }}
                    >
                      {/* Фото */}
                      <img
                        src={dish.thumbnail}
                        alt={dish.name}
                        className="w-full h-full object-cover"
                      />

                      {/* Стеклянный тонер для неактивных */}
                      {!isActive && (
                        <div className="absolute inset-0
                                        bg-white/15 dark:bg-black/15 backdrop-blur-[3px]" />
                      )}

                      {/* Оранжевая рамка активной через box-shadow —
                          не обрезается overflow:hidden, сидит снаружи */}
                      {isActive && (
                        <motion.div
                          layoutId="active-ring"
                          className="absolute inset-0 rounded-2xl pointer-events-none"
                          style={{
                            boxShadow:
                              '0 0 0 2.5px #f97316, 0 8px 32px rgba(249,115,22,0.45)',
                          }}
                          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        />
                      )}
                    </motion.button>
                  );
                })}
              </motion.div>
            </div>

            {/* Стрелка «вперёд» */}
            <button
              onClick={nextDish}
              className="flex-shrink-0 p-2.5 rounded-full
                         bg-white/10 dark:bg-black/10 backdrop-blur-md border border-white/20
                         shadow-md hover:shadow-lg hover:bg-white/20 dark:hover:bg-black/20
                         transition-all hover:scale-110"
              aria-label="Next dish"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Стрелка скролл-вниз */}
          <div className="flex justify-center mt-1">
            <motion.button
              onClick={onScrollToFilters}
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 2.5 }}
              className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200
                         transition-colors cursor-pointer"
              aria-label="Scroll to menu"
            >
              <ChevronDown size={30} strokeWidth={2.5} />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Video Modal */}
      {currentDish.youtube && (
        <VideoModal
          youtubeUrl={currentDish.youtube}
          isOpen={videoOpen}
          onClose={() => setVideoOpen(false)}
        />
      )}
    </section>
  );
}