import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
interface Props {
  label: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}
export default function ToggleSwitch({ label, checked, onCheckedChange }: Props) {
  return (
    <div className="flex items-center space-x-2">
      <Switch
        id={`switch-${label}`}
        checked={checked}
        onCheckedChange={onCheckedChange}
      />
      <Label htmlFor={`switch-${label}`}>
        <span className="text-[13px] text-neutrals-700">{label}</span>
      </Label>
    </div>
  );
}
