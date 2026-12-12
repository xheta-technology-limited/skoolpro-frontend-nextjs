"use client";

import { useState } from "react";
import { AddSquare } from "iconsax-reactjs";

import { Button } from "@/components/ui/custom-button";
import NewStandardSetModal from "./modals/new-standard-set-modal";

/** New Set button that opens the create-standard-set modal. */
export default function NewStandardSetButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        leftIcon={
          <AddSquare variant="Bulk" size={20} className="text-base-white" />
        }
      >
        New Set
      </Button>

      <NewStandardSetModal open={open} onOpenChange={setOpen} />
    </>
  );
}
