import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaTelegramPlane, FaInstagram, FaWhatsapp } from 'react-icons/fa';

const socialLinks = [
  {
    href: 'https://t.me/',
    icon: FaTelegramPlane,
    label: 'Telegram',
    // Tailwind не поддерживает произвольные hover-цвета через классы —
    // используем inline style для брендовых цветов
    hoverColor: '#2AABEE',
  },
  {
    href: 'https://instagram.com/',
    icon: FaInstagram,
    label: 'Instagram',
    hoverColor: '#E1306C',
  },
  {
    href: 'https://wa.me/',
    icon: FaWhatsapp,
    label: 'WhatsApp',
    hoverColor: '#25D366',
  },
];

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-zinc-100 dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Left */}
          <div>
            <h3 className="text-xl font-bold text-gradient mb-2">{t('brand.name')}</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-xs">
              {t('footer.description')}
            </p>
          </div>

          {/* Right */}
          <div className="flex flex-col sm:flex-row gap-8 sm:justify-end">
            {/* Social icons */}
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-zinc-400 mb-4">
                {t('footer.social')}
              </p>
              <div className="flex flex-row gap-4">
                {socialLinks.map(({ href, icon: Icon, label, hoverColor }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="text-neutral-400 transition-colors duration-300"
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.color = hoverColor;
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.color = '';
                    }}
                  >
                    <Icon size={24} />
                  </a>
                ))}
              </div>
            </div>

            {/* Contact — без изменений */}
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-zinc-400 mb-3">
                {t('footer.contact')}
              </p>
              <a
                href="tel:+10000000000"
                className="block text-sm text-zinc-600 dark:text-zinc-300 hover:text-brand-500 transition-colors"
              >
                +1 (000) 000-0000
              </a>
              <Link
                to="/about"
                className="block mt-2 text-sm text-zinc-600 dark:text-zinc-300 hover:text-brand-500 transition-colors"
              >
                {t('footer.aboutUs')}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-400">
          © {new Date().getFullYear()} Digital Food Menu. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
