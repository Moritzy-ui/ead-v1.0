import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Dropdown } from '@/components/ui/Dropdown';

interface FiltersProps {
  categories: string[];
  areas: string[];
  selectedCategory: string;
  selectedArea: string;
  sortOrder: 'default' | 'az' | 'za';
  onCategoryChange: (value: string) => void;
  onAreaChange: (value: string) => void;
  onSortChange: (value: 'default' | 'az' | 'za') => void;
}

export function Filters({
  categories,
  areas,
  selectedCategory,
  selectedArea,
  sortOrder,
  onCategoryChange,
  onAreaChange,
  onSortChange,
}: FiltersProps) {
  const { t } = useTranslation();

  const categoryOptions = useMemo(() => [
    { value: '', label: `${t('filter.all')} ${t('filter.category')}` },
    ...categories.map((cat) => ({ value: cat, label: cat })),
  ], [categories, t]);

  const areaOptions = useMemo(() => [
    { value: '', label: `${t('filter.all')} ${t('filter.area')}` },
    ...areas.map((area) => ({ value: area, label: area })),
  ], [areas, t]);

  const sortOptions = useMemo(() => [
    { value: 'default', label: t('sort.default') },
    { value: 'az',      label: t('sort.az') },
    { value: 'za',      label: t('sort.za') },
  ], [t]);

  return (
    <div className="flex flex-wrap gap-3 items-center">
      {/* Category */}
      <Dropdown
        value={selectedCategory}
        options={categoryOptions}
        onChange={onCategoryChange}
      />

      {/* Area */}
      <Dropdown
        value={selectedArea}
        options={areaOptions}
        onChange={onAreaChange}
      />

      {/* Sort */}
      <Dropdown
        value={sortOrder}
        options={sortOptions}
        onChange={(v) => onSortChange(v as 'default' | 'az' | 'za')}
      />
    </div>
  );
}
