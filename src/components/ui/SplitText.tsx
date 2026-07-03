import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface SplitTextProps {
  children: string;
  className?: string;
  splitType?: 'chars' | 'words';
  delay?: number; // задержка между элементами (мс)
  duration?: number; // длительность анимации (сек)
  ease?: string;
  tag?: keyof JSX.IntrinsicElements;
  from?: {
    opacity?: number;
    y?: number;
    x?: number;
    scale?: number;
    rotate?: number;
  };
  threshold?: number; // порог IntersectionObserver (0-1)
}

export function SplitText({
  children,
  className = '',
  splitType = 'chars',
  delay = 30,
  duration = 0.5,
  ease = 'easeOut',
  tag = 'span',
  from = { opacity: 0, y: 20 },
  threshold = 0.1,
}: SplitTextProps) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [threshold]);

  const text = children || '';

  // Разбиваем: chars → по символам, words → по пробелам (без потери \n)
  const elements: Array<{ type: 'text'; value: string } | { type: 'br' }> =
    splitType === 'chars'
      ? text.split('').map(ch => ({ type: 'text' as const, value: ch }))
      : text.split(/( |\n)/).map(token =>
          token === '\n'
            ? { type: 'br' as const }
            : { type: 'text' as const, value: token }
        ).filter(t => t.type === 'br' || (t as { type: 'text'; value: string }).value !== '');

  // Считаем только текстовые токены для задержки анимации
  let animIndex = 0;

  const Tag = tag as any;

  // Ease mapping
  const easeMap: Record<string, any> = {
    'easeOut': [0.25, 0.1, 0.25, 1],
    'easeIn': [0.4, 0, 1, 1],
    'easeInOut': [0.4, 0, 0.2, 1],
    'power3.out': [0.215, 0.61, 0.355, 1],
  };

  return (
    <Tag ref={ref} className={className}>
      {elements.map((el, index) => {
        if (el.type === 'br') {
          return <br key={`br-${index}`} />;
        }
        const currentAnimIndex = animIndex++;
        return (
          <motion.span
            key={index}
            initial={from}
            animate={isVisible ? { opacity: 1, y: 0, x: 0, scale: 1, rotate: 0 } : from}
            transition={{
              duration,
              delay: isVisible ? (currentAnimIndex * delay) / 1000 : 0,
              ease: easeMap[ease] || ease,
            }}
            style={{
              display: 'inline-block',
              whiteSpace: splitType === 'chars' ? 'pre' : 'normal',
              marginRight: splitType === 'words' ? '0.25em' : undefined,
            }}
          >
            {el.value}
          </motion.span>
        );
      })}
    </Tag>
  );
}
