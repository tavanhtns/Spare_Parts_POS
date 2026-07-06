import { ComboSelect } from '@/components/ui/ComboSelect';
import { useUnitsStore } from '@/stores/unitsStore';

interface Props { value?: string; onChange: (value: string) => void; }

export function UnitSelect({ value, onChange }: Props) {
  const { units, add, update, remove } = useUnitsStore();
  return (
    <ComboSelect
      items={units}
      value={value}
      onChange={onChange}
      onAdd={add}
      onUpdate={update}
      onRemove={remove}
      getLatestId={(label) => useUnitsStore.getState().units.find((u) => u.label === label)?.id}
      placeholder="ເລືອກ ຫຼື ພິມເພີ່ມ..."
    />
  );
}
