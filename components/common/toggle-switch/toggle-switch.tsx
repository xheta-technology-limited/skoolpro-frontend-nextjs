import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
interface Props {
  label: string;
}
export default function ToggleSwitch({ label }: Props) {
  return (
    <div className="flex items-center space-x-2">
      <Switch id={`switch-${label}`} />
      <Label htmlFor={`switch-${label}`}>
        <span className="text-[13px] text-neutrals-700">{label}</span>
      </Label>
    </div>
  );
}
