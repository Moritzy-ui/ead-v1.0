import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

export function About() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <h1 className="text-5xl font-extrabold mb-6 text-gradient">{t('about.title')}</h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-300 mb-12 leading-relaxed">
            {t('about.content')}
          </p>

          <div className="glass-card rounded-2xl p-8 mb-8">
            <h2 className="text-2xl font-bold mb-4">{t('about.mission')}</h2>
            <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {t('about.missionText')}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-8">
            <h2 className="text-2xl font-bold mb-4">Tech Stack</h2>
            <div className="flex flex-wrap gap-3">
              {['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Supabase', 'PostgreSQL', 'OpenAI API'].map((tech) => (
                <span
                  key={tech}
                  className="px-4 py-2 rounded-full bg-zinc-100 dark:bg-zinc-800 text-sm font-medium"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
