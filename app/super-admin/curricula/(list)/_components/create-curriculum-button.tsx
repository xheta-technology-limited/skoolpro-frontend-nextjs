"use client";

import { useState } from "react";
import { AddSquare } from "iconsax-reactjs";

import { Button } from "@/components/ui/custom-button";
import AddCurriculumModal from "./modals/AddCurriculumModal";

/** Create Curriculum button that opens the add-curriculum modal. */
export default function CreateCurriculumButton() {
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
        Create Curriculum
      </Button>

      <AddCurriculumModal open={open} onOpenChange={setOpen} />
    </>
  );
}
