import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Dish } from '@/types/dish';
import { SplitText } from '@/components/ui/SplitText';

interface DishCardProps {
  dish: Dish;
  index?: number;
}

export function DishCard({ dish, index = 0 }: DishCardProps) {
  const { t } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      className="group relative rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-shadow duration-300
                 bg-white/10 dark:bg-black/5 backdrop-blur-lg border border-white/20 dark:border-white/10"
    >
      <Link to={`/dish/${dish.id}`} className="block">
        {/* Image */}
        <div className="relative h-52 overflow-hidden">
          <motion.img
            src={dish.thumbnail}
            alt={dish.name}
            loading="lazy"
            whileHover={{ scale: 1.08 }}
            transition={{ duration: 0.4 }}
            className="w-full h-full object-cover"
          />
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          {/* Category pill on image */}
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide
                           bg-black/30 backdrop-blur-sm text-white border border-white/20">
            {dish.category}
          </span>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col">
          {/* Название */}
          <SplitText
            tag="h3"
            splitType="chars"
            delay={15}
            duration={0.5}
            from={{ opacity: 0, y: 15 }}
            threshold={0.05}
            className="text-base font-bold mb-1.5 group-hover:text-brand-500 transition-colors line-clamp-1 text-zinc-900 dark:text-white"
          >
            {dish.name}
          </SplitText>

          {/* Кухня — фиксированная высота всегда, текст скрыт если area нет */}
          <div className="h-5 mb-3 flex items-center">
            {dish.area ? (
              <SplitText
                tag="p"
                splitType="words"
                delay={25}
                duration={0.4}
                from={{ opacity: 0, y: 10 }}
                threshold={0.05}
                className="text-xs text-zinc-500 dark:text-zinc-400 leading-none"
              >
                {`${dish.area} Cuisine`}
              </SplitText>
            ) : (
              <span className="invisible text-xs">—</span>
            )}
          </div>

          {/* Ссылка */}
          <SplitText
            tag="p"
            splitType="words"
            delay={25}
            duration={0.4}
            from={{ opacity: 0, y: 10 }}
            threshold={0.05}
            className="text-sm text-brand-500 font-semibold"
          >
            {t('dish.viewRecipe') + ' →'}
          </SplitText>
        </div>
      </Link>
    </motion.div>
  );
}
