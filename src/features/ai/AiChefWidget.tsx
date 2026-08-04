import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Send, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { sendAiChefMessage } from '@/api/ai';
import { Dish } from '@/types/dish';
import { useAiChef } from './AiChefContext';

type ChatRole = 'assistant' | 'user';

interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

interface AiChefWidgetProps {
  dishes: Dish[];
  currentDish?: Dish | null;
  locale: string;
}

const promptKeys = [
  'ai.promptWhatCanICook',
  'ai.promptSuggest3',
  'ai.promptMissing',
  'ai.promptHealthy',
  'ai.promptShoppingList',
];

function createMessage(role: ChatRole, content: string): ChatMessage {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    role,
    content,
  };
}

export function AiChefWidget({ dishes, currentDish, locale }: AiChefWidgetProps) {
  const { t } = useTranslation();
  const {
    selectedIngredients,
    isAiChefOpen,
    queuedPrompt,
    openAiChef,
    closeAiChef,
    consumeQueuedPrompt,
  } = useAiChef();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAiChefOpen) return;

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') closeAiChef();
    };

    document.addEventListener('keydown', onKeyDown);
    window.setTimeout(() => inputRef.current?.focus(), 120);

    return () => document.removeEventListener('keydown', onKeyDown);
  }, [closeAiChef, isAiChefOpen]);

  useEffect(() => {
    if (!queuedPrompt) return;
    setInput(queuedPrompt);
    consumeQueuedPrompt();
  }, [consumeQueuedPrompt, queuedPrompt]);

  useEffect(() => {
    messagesRef.current?.scrollTo({
      top: messagesRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, loading]);

  const submitMessage = async (value: string) => {
    const message = value.trim();
    if (!message || loading) return;

    setInput('');
    setError(null);
    setMessages(prev => [...prev, createMessage('user', message)]);
    setLoading(true);

    try {
      const reply = await sendAiChefMessage({
        message,
        selectedIngredients,
        dishes,
        currentDish,
        locale,
      });
      setMessages(prev => [...prev, createMessage('assistant', reply)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('ai.notConfigured'));
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitMessage(input);
  };

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      void submitMessage(input);
    }
  };

  return (
    <>
      <motion.button
        type="button"
        onClick={() => openAiChef()}
        aria-label="Open AI Fridge Chef"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.96 }}
        className="fixed bottom-5 right-5 z-[70] flex h-14 w-14 items-center justify-center
                   rounded-full bg-brand-500 text-2xl shadow-2xl shadow-brand-500/35
                   ring-1 ring-white/40 transition-[box-shadow,filter]
                   hover:shadow-brand-500/55 hover:brightness-105
                   dark:ring-white/10 sm:bottom-6 sm:right-6"
      >
        <span aria-hidden="true">🍕</span>
      </motion.button>

      <AnimatePresence>
        {isAiChefOpen && (
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="false"
            aria-labelledby="ai-chef-title"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-x-3 bottom-20 z-[80] mx-auto flex max-h-[72vh] max-w-[420px]
                       flex-col overflow-hidden rounded-2xl border border-zinc-200/80
                       bg-white/95 shadow-2xl shadow-zinc-900/20 backdrop-blur-xl
                       dark:border-white/10 dark:bg-zinc-950/95 dark:shadow-black/40
                       sm:inset-x-auto sm:right-6 sm:mx-0 sm:w-[390px]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200/80 px-4 py-4 dark:border-white/10">
              <div>
                <h2 id="ai-chef-title" className="text-base font-bold text-zinc-950 dark:text-white">
                  {t('ai.title')}
                </h2>
                <p className="mt-0.5 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
                  {t('ai.subtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={closeAiChef}
                aria-label={t('ai.close')}
                className="rounded-full p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900
                           dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-zinc-200/80 px-4 py-3 dark:border-white/10">
              {promptKeys.map(key => (
                <button
                  key={key}
                  type="button"
                  onClick={() => void submitMessage(t(key))}
                  className="rounded-full border border-brand-500/25 bg-brand-50 px-3 py-1.5
                             text-xs font-semibold text-brand-700 transition-colors
                             hover:border-brand-500/45 hover:bg-brand-100
                             dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500/15"
                >
                  {t(key)}
                </button>
              ))}
            </div>

            <div ref={messagesRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4 scrollbar-thin">
              {messages.length === 0 && !loading ? (
                <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/80 p-4 text-sm
                                leading-6 text-zinc-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400">
                  {selectedIngredients.length > 0 ? (
                    <>
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                        {t('ai.selectedIngredients')}
                      </p>
                      <p>{selectedIngredients.join(', ')}</p>
                    </>
                  ) : (
                    <p>{t('ai.empty')}</p>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map(message => (
                    <div
                      key={message.id}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[86%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${
                          message.role === 'user'
                            ? 'bg-brand-500 text-white'
                            : 'border border-zinc-200 bg-zinc-50 text-zinc-800 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200'
                        }`}
                      >
                        {message.content}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {loading && (
                <div className="mt-3 flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
                  <Loader2 className="animate-spin text-brand-500" size={16} />
                  {t('ai.loading')}
                </div>
              )}

              {error && (
                <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}
            </div>

            <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-zinc-200/80 p-3 dark:border-white/10">
              <input
                ref={inputRef}
                value={input}
                onChange={event => setInput(event.target.value)}
                onKeyDown={onInputKeyDown}
                placeholder={t('ai.inputPlaceholder')}
                className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm
                           text-zinc-900 outline-none ring-2 ring-transparent transition
                           placeholder:text-zinc-400 focus:border-brand-500 focus:ring-brand-500/20
                           dark:border-white/10 dark:bg-zinc-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={loading || input.trim().length === 0}
                aria-label={t('ai.send')}
                className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-brand-500 text-white
                           transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-zinc-300
                           dark:disabled:bg-zinc-700"
              >
                {loading ? <Loader2 className="animate-spin" size={17} /> : <Send size={17} />}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
