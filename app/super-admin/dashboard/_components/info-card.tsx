import Link from "next/link";
import { ArrowUp2, type Icon } from "iconsax-reactjs";
import { Text } from "@/components/ui";

interface Props {
  title: string;
  icon: Icon;
  value: string | number;
  trend?: number;
  href: string;
}

export default function InfoCard({ title, icon, value, trend, href }: Props) {
  const Icon = icon;

  return (
    <Link
      href={href}
      className="block rounded-ml bg-white p-4 transition-colors hover:bg-primary-bg/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
    >
      <div className="mb-2 flex w-full items-center justify-between gap-3">
        <Text
          scale="caption"
          className="max-w-[60%] whitespace-normal wrap-anywhere text-neutrals-800"
        >
          {title}
        </Text>

        <div className="flex size-11.25 shrink-0 items-center justify-center rounded-[9px] bg-primary-bg">
          <Icon variant="Bulk" size={24} className="text-primary" />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Text scale="feature" weight="accent" className="text-neutrals-900">
          {value}
        </Text>
        {typeof trend === "number" && (
          <Text
            as="span"
            scale="caption"
            className="flex items-center gap-0.5 text-success-200"
          >
            <ArrowUp2 variant="Linear" size={12} />
            {trend}%
          </Text>
        )}
      </div>
    </Link>
  );
}
