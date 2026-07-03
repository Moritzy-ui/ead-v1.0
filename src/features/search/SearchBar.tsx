import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  const { t } = useTranslation();

  return (
    <div className="relative">
      <Search
        className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
        size={20}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t('search.placeholder')}
        className="
          w-full pl-12 pr-4 py-3 rounded-xl
          bg-white/80 dark:bg-zinc-900/80
          backdrop-blur-md
          border border-zinc-200/50 dark:border-zinc-700/50
          outline-none
          ring-2 ring-transparent
          focus:ring-brand-500 focus:border-brand-500
          transition-[box-shadow,border-color] duration-200
        "
      />
    </div>
  );
}
