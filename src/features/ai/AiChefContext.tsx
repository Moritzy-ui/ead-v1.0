import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

interface AiChefContextValue {
  selectedIngredients: string[];
  setSelectedIngredients: (ingredients: string[]) => void;
  addSelectedIngredients: (ingredients: string[]) => void;
  clearSelectedIngredients: () => void;
  isAiChefOpen: boolean;
  queuedPrompt: string | null;
  openAiChef: (prompt?: string) => void;
  closeAiChef: () => void;
  consumeQueuedPrompt: () => void;
}

const AiChefContext = createContext<AiChefContextValue | null>(null);

interface AiChefProviderProps {
  children: ReactNode;
}

export function AiChefProvider({ children }: AiChefProviderProps) {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [isAiChefOpen, setIsAiChefOpen] = useState(false);
  const [queuedPrompt, setQueuedPrompt] = useState<string | null>(null);

  const addSelectedIngredients = useCallback((ingredients: string[]) => {
    setSelectedIngredients(prev => {
      const existing = new Set(prev.map(item => item.toLowerCase()));
      const next = [...prev];

      ingredients.forEach(ingredient => {
        const normalized = ingredient.trim();
        if (!normalized || existing.has(normalized.toLowerCase())) return;
        existing.add(normalized.toLowerCase());
        next.push(normalized);
      });

      return next;
    });
  }, []);

  const clearSelectedIngredients = useCallback(() => {
    setSelectedIngredients([]);
  }, []);

  const openAiChef = useCallback((prompt?: string) => {
    if (prompt) setQueuedPrompt(prompt);
    setIsAiChefOpen(true);
  }, []);

  const closeAiChef = useCallback(() => {
    setIsAiChefOpen(false);
  }, []);

  const consumeQueuedPrompt = useCallback(() => {
    setQueuedPrompt(null);
  }, []);

  const value = useMemo<AiChefContextValue>(() => ({
    selectedIngredients,
    setSelectedIngredients,
    addSelectedIngredients,
    clearSelectedIngredients,
    isAiChefOpen,
    queuedPrompt,
    openAiChef,
    closeAiChef,
    consumeQueuedPrompt,
  }), [
    selectedIngredients,
    addSelectedIngredients,
    clearSelectedIngredients,
    isAiChefOpen,
    queuedPrompt,
    openAiChef,
    closeAiChef,
    consumeQueuedPrompt,
  ]);

  return (
    <AiChefContext.Provider value={value}>
      {children}
    </AiChefContext.Provider>
  );
}

export function useAiChef() {
  const context = useContext(AiChefContext);
  if (!context) {
    throw new Error('useAiChef must be used within AiChefProvider');
  }
  return context;
}
