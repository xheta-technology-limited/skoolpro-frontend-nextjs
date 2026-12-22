import { Text } from "@/components/ui";
import type { Icon } from "iconsax-reactjs";

interface Props {
  title: string;
  icon: Icon;
  value: string | number;
}
export default function InfoCard({ title, icon, value }: Props) {
  const Icon = icon;
  return (
    <div className="p-4 bg-base-white rounded-ml">
      <div className="flex justify-between w-full items-center mb-2">
        <Text
          scale={"caption"}
          className="max-w-[60%] wrap-anywhere whitespace-normal"
        >
          {title}
        </Text>

        <div className="w-11.25 h-11.25 rounded-[9px] flex items-center justify-center">
          <Icon variant="Bulk" size={24} className="text-primary-100"></Icon>
        </div>
      </div>

      <div className="flex gap-2">
        <Text scale={"feature"} weight={"accent"}>
          {value}
        </Text>
        <Text scale={"caption"} className="text-success-200">
          {""}
        </Text>
      </div>
    </div>
  );
}
