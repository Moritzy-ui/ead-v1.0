import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface VideoModalProps {
  youtubeUrl: string;
  isOpen: boolean;
  onClose: () => void;
}

function getYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
  return match ? match[1] : null;
}

export function VideoModal({ youtubeUrl, isOpen, onClose }: VideoModalProps) {
  const { t } = useTranslation();
  const videoId = getYouTubeId(youtubeUrl);

  // Закрытие по Escape + блокировка скролла
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        // Backdrop — кликабельный, закрывает модалку
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          // z-[200] — выше хедера (z-50), выше бургера (z-[60])
          className="fixed inset-0 z-[200] flex items-center justify-center p-4
                     bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          {/* Контейнер модалки — останавливаем всплытие клика */}
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            // Полностью непрозрачный фон — явно задан без glass-card
            className="relative w-full max-w-4xl rounded-2xl shadow-2xl
                       bg-zinc-900 dark:bg-zinc-950
                       border border-zinc-700 dark:border-zinc-800"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header модалки */}
            <div className="flex items-center justify-between px-5 py-4
                            border-b border-zinc-700 dark:border-zinc-800">
              <span className="font-semibold text-white">{t('video.title')}</span>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-zinc-400
                           hover:bg-zinc-700 hover:text-white
                           transition-colors"
                aria-label={t('video.close')}
              >
                <X size={20} />
              </button>
            </div>

            {/* Видео — 16:9 через padding-top трюк */}
            <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
              {videoId ? (
                <iframe
                  // pointer-events-auto — iframe всегда кликабелен
                  className="absolute inset-0 w-full h-full rounded-b-2xl pointer-events-auto"
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
                  title="Recipe video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  style={{ border: 'none' }}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center
                                text-zinc-400 rounded-b-2xl">
                  {t('dish.noVideo')}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
