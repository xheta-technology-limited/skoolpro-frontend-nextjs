import { Button } from "@/components/ui/custom-button";

interface Props {
  submitLabel: string;
  onCancel: () => void;
  loading?: boolean;
}

/** Cancel + submit footer shared by the curriculum modals. */
export default function ModalActions({
  submitLabel,
  onCancel,
  loading,
}: Props) {
  return (
    <div className="flex gap-4 pt-2">
      <button
        type="button"
        onClick={onCancel}
        className="flex h-14 flex-1 items-center justify-center rounded-[28px] border border-primary bg-base-white px-8 py-4"
      >
        <span className="text-[16px] font-normal leading-[1.2] text-primary">
          Cancel
        </span>
      </button>

      <Button
        type="submit"
        loading={loading}
        className="h-14 flex-1 rounded-[28px]"
      >
        {submitLabel}
      </Button>
    </div>
  );
}
