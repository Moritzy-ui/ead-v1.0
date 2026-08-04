import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getDishById } from '@/api/recipes';
import { Dish } from '@/types/dish';
import { VideoModal } from '@/features/video/VideoModal';
import { SplitText } from '@/components/ui/SplitText';
import { ArrowLeft, Play, Loader2, ExternalLink } from 'lucide-react';

export function DishDetail() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const [dish, setDish] = useState<Dish | null>(null);
  const [loading, setLoading] = useState(true);
  const [videoOpen, setVideoOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getDishById(id)
      .then(setDish)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-brand-500" size={48} />
      </div>
    );
  }

  if (!dish) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <h2 className="text-2xl font-bold mb-4">{t('notFound.title')}</h2>
        <Link
          to="/"
          className="px-6 py-3 rounded-xl bg-brand-500 text-white hover:bg-brand-600 transition-colors"
        >
          {t('notFound.back')}
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Back Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-zinc-500 hover:text-brand-500 transition-colors"
        >
          <ArrowLeft size={20} />
          {t('dish.backToMenu')}
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative aspect-square rounded-3xl overflow-hidden shadow-2xl"
          >
            <img
              src={dish.thumbnail}
              alt={dish.name}
              className="w-full h-full object-cover"
            />
            {dish.youtube && (
              <button
                onClick={() => setVideoOpen(true)}
                className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/50 transition-colors group"
              >
                <div className="flex items-center gap-3 px-6 py-3 rounded-full bg-white/90 group-hover:bg-white transition-colors">
                  <Play size={20} className="text-brand-500 fill-brand-500" />
                  <span className="font-semibold text-zinc-900">
                    {t('dish.watchVideo')}
                  </span>
                </div>
              </button>
            )}
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <SplitText
              tag="h1"
              splitType="chars"
              delay={35}
              duration={0.6}
              ease="power3.out"
              from={{ opacity: 0, y: 40 }}
              threshold={0.1}
              className="text-4xl font-extrabold mb-4 leading-tight"
            >
              {dish.name}
            </SplitText>
            <div className="flex flex-wrap gap-2 mb-6">
              <span className="px-4 py-2 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-medium">
                {dish.category}
              </span>
              <span className="px-4 py-2 rounded-full bg-zinc-100 dark:bg-zinc-800 font-medium">
                {dish.area}
              </span>
            </div>

            {dish.tags && dish.tags.length > 0 && (
              <div className="mb-6">
                <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                  {t('dish.tags')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {dish.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="text-xs px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Ingredients */}
            <div className="mb-8">
              <h2 className="text-xl font-bold mb-4">{t('dish.ingredients')}</h2>
              <ul className="space-y-2">
                {dish.ingredients.map((ingredient, i) => (
                  <li
                    key={i}
                    className="flex justify-between items-center py-2 px-3 rounded-lg glass-card"
                  >
                    <span>{ingredient}</span>
                    <span className="text-zinc-500 text-sm">{dish.measures[i]}</span>
                  </li>
                ))}
              </ul>
            </div>

            {dish.source && (
              <a
                href={dish.source}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-brand-500 hover:text-brand-600 transition-colors text-sm mb-6"
              >
                <ExternalLink size={16} />
                {t('dish.source')}
              </a>
            )}
          </motion.div>
        </div>

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-16"
        >
          <SplitText
            tag="h2"
            splitType="chars"
            delay={40}
            duration={0.7}
            from={{ opacity: 0, y: 30 }}
            threshold={0.1}
            className="text-3xl font-bold mb-6"
          >
            {t('dish.instructions')}
          </SplitText>
          <div className="prose prose-zinc dark:prose-invert max-w-none glass-card rounded-2xl p-8">
            <div className="space-y-4 leading-relaxed">
              {dish.instructions
                .split('\n')
                .filter(p => p.trim() !== '')
                .map((paragraph, index) => (
                  <SplitText
                    key={index}
                    tag="p"
                    splitType="words"
                    delay={8}
                    duration={0.5}
                    from={{ opacity: 0, y: 15 }}
                    threshold={0.05}
                    className="text-base leading-relaxed block"
                  >
                    {paragraph.trim()}
                  </SplitText>
                ))
              }
            </div>
          </div>
        </motion.div>
      </div>

      {/* Video Modal */}
      {dish.youtube && (
        <VideoModal
          youtubeUrl={dish.youtube}
          isOpen={videoOpen}
          onClose={() => setVideoOpen(false)}
        />
      )}
    </div>
  );
}
