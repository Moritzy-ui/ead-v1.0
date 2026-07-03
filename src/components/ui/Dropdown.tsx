import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

interface DropdownOption {
  value: string;
  label: string;
}

interface DropdownProps {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function Dropdown({ value, options, onChange, placeholder, className = '' }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Закрытие при клике вне области
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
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

  const selectedOption = options.find((opt) => opt.value === value);
  const displayText = selectedOption ? selectedOption.label : placeholder || 'Select...';

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      {/* Кнопка-триггер */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="
          flex items-center justify-between gap-3
          w-full min-w-[160px] px-4 py-2.5 rounded-xl
          bg-white/10 dark:bg-black/5 backdrop-blur-lg
          border border-white/20 dark:border-white/10
          text-sm font-medium text-zinc-800 dark:text-zinc-100
          shadow-md hover:shadow-lg
          transition-all duration-200
          hover:bg-white/15 dark:hover:bg-black/10
        "
      >
        <span className="truncate">{displayText}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown size={16} className="text-zinc-500 dark:text-zinc-400" />
        </motion.div>
      </button>

      {/* Выпадающий список */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="
              absolute top-full left-0 right-0 mt-2 z-50
              max-h-[280px] overflow-y-auto
              rounded-xl
              bg-zinc-900/95 dark:bg-zinc-950/95 backdrop-blur-md
              border border-white/10
              shadow-2xl
              scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent
            "
          >
            {options.map((option, index) => (
              <motion.button
                key={option.value}
                onClick={() => handleSelect(option.value)}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className={`
                  w-full text-left px-4 py-2.5 text-sm
                  transition-colors duration-150
                  ${
                    option.value === value
                      ? 'bg-brand-500/20 text-brand-400 font-semibold'
                      : 'text-zinc-200 hover:bg-brand-500/10 hover:text-brand-400'
                  }
                  first:rounded-t-xl last:rounded-b-xl
                `}
              >
                {option.label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
