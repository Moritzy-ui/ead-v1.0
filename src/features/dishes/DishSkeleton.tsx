import { motion } from 'framer-motion';

// Одна скелетон-карточка — точно повторяет форму DishCard
export function DishSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden
                    bg-white/10 dark:bg-black/5
                    backdrop-blur-lg border border-white/20 dark:border-white/10
                    shadow-xl">
      {/* Изображение */}
      <div className="relative h-52 bg-neutral-200 dark:bg-neutral-800 animate-pulse">
        {/* Бейдж-заглушка (category pill) */}
        <div className="absolute top-3 left-3 h-5 w-20 rounded-full
                        bg-neutral-300 dark:bg-neutral-700" />
      </div>

      {/* Контент */}
      <div className="p-4 space-y-3">
        {/* Название */}
        <div className="h-4 rounded-full bg-neutral-200 dark:bg-neutral-800 w-4/5 animate-pulse" />
        {/* Кухня */}
        <div className="h-3 rounded-full bg-neutral-200 dark:bg-neutral-800 w-2/5 animate-pulse" />
        {/* Ссылка */}
        <div className="h-3 rounded-full bg-orange-500/20 w-1/3 animate-pulse mt-1" />
      </div>
    </div>
  );
}

// Сетка скелетонов — встраивается вместо реальной DishGrid
export function DishSkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
    >
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.07 }}
        >
          <DishSkeleton />
        </motion.div>
      ))}
    </motion.div>
  );
}
