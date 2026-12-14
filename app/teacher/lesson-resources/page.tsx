import HeaderPlusCTA from "@/components/common/header-plus-cta/header-plus-cta";
import { Button } from "@/components/ui/custom-button";
import { AddSquare } from "iconsax-reactjs";

export default function Page() {
  return (
    <div>
      <HeaderPlusCTA className="mb-6" header="Learning resource" variant="md">
        <Button
          leftIcon={
            <AddSquare variant="Bulk" size={20} className="text-base-white" />
          }
        >
          Add Resource
        </Button>
      </HeaderPlusCTA>
    </div>
  );
}
