"use client";
import { useForm, FormProvider } from "react-hook-form";
import { passwordForm } from "./types";
import { Input } from "@/components/ui/form";
import { Button } from "@/components/ui/custom-button";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema } from "./_schemas/reset-password-schema";
import { SuccessModal } from "@/components/common";
import { useState } from "react";
import { useProgressRouter } from "@/features/page-loader";
import { useSearchParams } from "next/navigation";
import { usePasswordSubmit } from "./_hooks/use-password-submit";

const FLOWS = {
  forced: { href: "/teacher", cta: "Proceed to dashboard" },
  normal: { href: "/login", cta: "Proceed to login" },
} as const;

const Form = () => {
  const [open, setOpen] = useState(false);
  const router = useProgressRouter();
  const forced = useSearchParams().get("forced") === "true";
  const { href, cta } = FLOWS[forced ? "forced" : "normal"];

  const methods = useForm<passwordForm>({
    defaultValues: { password: "", password_confirmation: "" },
    resolver: zodResolver(resetPasswordSchema),
  });

  const { submit, isPending } = usePasswordSubmit(forced, () => setOpen(true));

  return (
    <>
      <FormProvider {...methods}>
        <form
          className="flex flex-col sm:h-auto gap-6 w-125"
          onSubmit={methods.handleSubmit(submit)}
        >
          <Input name="password" label="Enter a password" type="password" />
          <Input
            name="password_confirmation"
            label="Confirm password"
            type="password"
          />
          <Button
            size="lg"
            className="w-full mt-auto sm:mt-0 sm:w-fit self-end"
            loading={isPending}
          >
            Update password
          </Button>
        </form>
      </FormProvider>

      <SuccessModal
        isOpen={open}
        onClose={() => router.push(href)}
        subheading="Your password reset was successful"
      >
        <Button onClick={() => router.push(href)} size="lg">
          {cta}
        </Button>
      </SuccessModal>
    </>
  );
};

export default Form;
