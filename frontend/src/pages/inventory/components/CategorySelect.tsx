import { ComboSelect } from '@/components/ui/ComboSelect';
import { useCategoriesStore } from '@/stores/categoriesStore';

interface Props { value?: string; onChange: (value: string) => void; }

export function CategorySelect({ value, onChange }: Props) {
  const { categories, add, update, remove } = useCategoriesStore();
  return (
    <ComboSelect
      items={categories}
      value={value}
      onChange={onChange}
      onAdd={add}
      onUpdate={update}
      onRemove={remove}
      getLatestId={(label) => useCategoriesStore.getState().categories.find((c) => c.label === label)?.id}
      placeholder="ເລືອກ ຫຼື ພິມເພີ່ມ..."
    />
  );
}
