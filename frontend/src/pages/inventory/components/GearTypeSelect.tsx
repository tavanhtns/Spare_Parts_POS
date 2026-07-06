import { ComboSelect } from '@/components/ui/ComboSelect';
import { useGearTypesStore } from '@/stores/gearTypesStore';

interface Props { value?: string; onChange: (value: string) => void; }

export function GearTypeSelect({ value, onChange }: Props) {
  const { gearTypes, add, update, remove } = useGearTypesStore();
  return (
    <ComboSelect
      items={gearTypes}
      value={value}
      onChange={onChange}
      onAdd={add}
      onUpdate={update}
      onRemove={remove}
      getLatestId={(label) => useGearTypesStore.getState().gearTypes.find((t) => t.label === label)?.id}
      placeholder="ເລືອກ ຫຼື ພິມເພີ່ມ..."
    />
  );
}
