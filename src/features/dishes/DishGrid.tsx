import { motion } from 'framer-motion';
import { Dish } from '@/types/dish';
import { DishCard } from './DishCard';

interface DishGridProps {
  dishes: Dish[];
}

// Каждая новая карточка появляется снизу вверх
const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      delay: i % 12 * 0.05, // задержка внутри текущей порции (0-11)
      ease: [0.25, 0.1, 0.25, 1],
    },
  }),
};

export function DishGrid({ dishes }: DishGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {dishes.map((dish, index) => (
        <motion.div
          key={dish.id}
          custom={index}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          layout
        >
          <DishCard dish={dish} index={index} />
        </motion.div>
      ))}
    </div>
  );
}
