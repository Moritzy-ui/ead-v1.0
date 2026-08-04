import { FormEvent, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChefHat, Eye, EyeOff, Loader2, Sparkles } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext';

export function Auth() {
  const { user, signIn, signUp, continueAsDemo, isDemoMode } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const destination = (location.state as { from?: string } | null)?.from ?? '/account';

  useEffect(() => {
    if (user) navigate(destination, { replace: true });
  }, [destination, navigate, user]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!email.includes('@')) {
      setError('Введите корректный email.');
      return;
    }
    if (password.length < 8) {
      setError('Пароль должен содержать минимум 8 символов.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await signUp(email, password, displayName);
        if (!isDemoMode) {
          setNotice('Аккаунт создан. Если включено подтверждение email, проверьте почту.');
        }
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось выполнить вход.');
    } finally {
      setLoading(false);
    }
  };

  const openDemo = () => {
    continueAsDemo();
    navigate('/account', { replace: true });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0b0b0b] px-4 pb-16 pt-28 text-white">
      <div className="pointer-events-none absolute inset-0 opacity-70 auth-grid" />
      <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-orange-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-amber-300/10 blur-[140px]" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="hidden lg:block"
        >
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-orange-300">
            <Sparkles size={14} />
            Recipe studio
          </div>
          <h1 className="max-w-2xl text-6xl font-black leading-[0.95] tracking-[-0.05em]">
            Создавайте блюда,
            <span className="block text-orange-500">которые запоминаются.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-zinc-400">
            Личный кабинет объединяет рецепты, публикацию, изображения и AI-помощника
            в одном аккуратном рабочем пространстве.
          </p>

          <div className="mt-12 grid max-w-xl grid-cols-3 gap-3">
            {[
              ['01', 'Supabase Auth'],
              ['02', 'RLS security'],
              ['03', 'AI Edge Function'],
            ].map(([number, label]) => (
              <div key={number} className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
                <span className="text-xs font-bold text-orange-400">{number}</span>
                <p className="mt-5 text-sm font-semibold text-zinc-200">{label}</p>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mx-auto w-full max-w-md rounded-[2rem] border border-white/10 bg-white/[0.055] p-6 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-8"
        >
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500">
              <ChefHat size={18} />
            </span>
            Forkful
          </Link>

          <h2 className="text-3xl font-black tracking-tight">
            {mode === 'signin' ? 'С возвращением' : 'Новый аккаунт'}
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            {mode === 'signin'
              ? 'Войдите, чтобы управлять своими рецептами.'
              : 'Создайте профиль автора и опубликуйте первое блюдо.'}
          </p>

          {isDemoMode && (
            <div className="mt-5 rounded-2xl border border-amber-300/20 bg-amber-300/10 p-4 text-sm leading-6 text-amber-100">
              Supabase ещё не подключён. Доступен полноценный локальный demo-режим.
            </div>
          )}

          <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === 'signup' && (
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Имя
                </span>
                <input
                  value={displayName}
                  onChange={event => setDisplayName(event.target.value)}
                  className="auth-input"
                  placeholder="Ваше имя"
                  autoComplete="name"
                />
              </label>
            )}

            <label className="block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-400">
                Email
              </span>
              <input
                value={email}
                onChange={event => setEmail(event.target.value)}
                className="auth-input"
                placeholder="chef@example.com"
                type="email"
                autoComplete="email"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-400">
                Пароль
              </span>
              <span className="relative block">
                <input
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  className="auth-input pr-12"
                  placeholder="Минимум 8 символов"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(value => !value)}
                  aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            {error && <p className="text-sm text-red-300">{error}</p>}
            {notice && <p className="text-sm text-emerald-300">{notice}</p>}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 px-5 py-3.5 text-sm font-black text-white shadow-xl shadow-orange-500/20 transition hover:bg-orange-400 disabled:opacity-60"
            >
              {loading && <Loader2 className="animate-spin" size={17} />}
              {mode === 'signin' ? 'Войти в кабинет' : 'Создать аккаунт'}
            </button>

            {isDemoMode && (
              <button
                type="button"
                onClick={openDemo}
                className="w-full rounded-2xl border border-white/10 px-5 py-3.5 text-sm font-bold text-zinc-200 transition hover:bg-white/[0.06]"
              >
                Открыть demo-кабинет
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={() => {
              setMode(value => value === 'signin' ? 'signup' : 'signin');
              setError('');
              setNotice('');
            }}
            className="mt-6 text-sm text-zinc-400 hover:text-white"
          >
            {mode === 'signin' ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
          </button>
        </motion.section>
      </div>
    </div>
  );
}
