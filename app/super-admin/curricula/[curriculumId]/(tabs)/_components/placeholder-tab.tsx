import { Text } from "@/components/ui";

interface Props {
  title: string;
  description: string;
}

/** Temporary empty state for tabs whose design/API is still pending. */
export default function PlaceholderTab({ title, description }: Props) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-1 rounded-ml border border-primary-100 bg-primary-bg px-4 text-center">
      <Text scale="caption" weight="accent" className="text-neutrals-800">
        {title}
      </Text>
      <Text scale="footnote" className="text-neutrals-700">
        {description}
      </Text>
    </div>
  );
}
