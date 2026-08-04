import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Sun, Moon, Languages, Calculator, UserRound } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/hooks/useTheme';
import ShinyText from '@/components/ui/ShinyText';

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);

  const languages = [
    { code: 'en', label: 'EN' },
    { code: 'ru', label: 'RU' },
    { code: 'kr', label: 'KG' }, // Кыргызский
  ];

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('lang', lng);
  };

  // Клик вне меню для закрытия
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Плавный скролл к верху при клике на логотип
  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    navigate('/');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <a href="/" onClick={handleLogoClick} className="flex items-center space-x-2">
            <ShinyText
              text={t('brand.name')}
              speed={4}
              color={theme === 'dark' ? '#a1a1aa' : '#52525b'}
              shineColor={theme === 'dark' ? '#ffffff' : '#f97316'}
              spread={90}
              pauseOnHover
              className="text-2xl font-bold"
            />
          </a>

          {/* Nav + Burger */}
          <div className="flex items-center gap-2">
            <Link
              to="/account"
              aria-label="Личный кабинет"
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 ${
                location.pathname.startsWith('/account')
                  ? 'bg-zinc-950 text-white shadow-lg dark:bg-white dark:text-zinc-950'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white'
              }`}
            >
              <UserRound size={17} />
              <span className="hidden md:inline">Кабинет</span>
            </Link>

            {/* Calculator link */}
            <Link
              to="/calculator"
              className={`
                hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium
                transition-all duration-200
                ${location.pathname === '/calculator'
                  ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white'
                }
              `}
            >
              <Calculator size={16} />
              <span>{t('nav.calculator') || 'Fridge'}</span>
            </Link>

            {/* Burger Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-16 right-4 z-[60] min-w-[200px]
                       rounded-xl p-4 shadow-2xl
                       bg-white dark:bg-zinc-900
                       border border-zinc-200 dark:border-zinc-700"
          >
            {/* Theme Toggle */}
            <div className="mb-4 pb-4 border-b border-zinc-200 dark:border-zinc-700">
              {/* Calculator — только на мобильных */}
              <Link
                to="/calculator"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 w-full px-3 py-2 rounded-lg mb-2
                           text-sm font-medium text-zinc-700 dark:text-zinc-300
                           hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <Calculator size={16} className="text-brand-500" />
                <span>{t('nav.calculator') || 'Fridge Calculator'}</span>
              </Link>
              <button
                onClick={toggleTheme}
                className="flex items-center justify-between w-full px-3 py-2 rounded-lg
                           hover:bg-zinc-100 dark:hover:bg-zinc-800
                           text-zinc-900 dark:text-zinc-100 transition-colors"
              >
                <span className="text-sm font-medium">
                  {theme === 'dark' ? t('theme.light') : t('theme.dark')}
                </span>
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>

            {/* Language Selector */}
            <div>
              <div className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                <Languages size={16} />
                <span>{t('lang.switch')}</span>
              </div>
              <div className="space-y-1 mt-2">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      changeLanguage(lang.code);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm font-medium ${
                      i18n.language === lang.code
                        ? 'bg-brand-500 text-white'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
