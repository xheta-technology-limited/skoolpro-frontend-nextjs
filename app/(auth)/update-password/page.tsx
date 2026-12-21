import Image from "next/image";
import Form from "./Form";
import Link from "next/link";
import { AdmiralBlue11 } from "@/components/icons/logos";
import { Suspense } from "react";

const UpdatePassword = () => {
  return (
    <div className="py-12 px-6 h-full sm:px-14 md:px-29.25 flex flex-col items-center w-full">
      <Link href={"/"} className="mb-20.75">
        <AdmiralBlue11 height={51} width={199} />
      </Link>

      <div className="flex h-full flex-wrap xl:flex-nowrap gap-16.5 items-center justify-center w-full">
        <Image
          src={"/images/login-card-password.png"}
          height={660}
          width={640}
          alt="welcome"
          className="hidden w-64 h-auto md:w-160 sm:block"
        />
        <Suspense fallback={null}>
          <Form />
        </Suspense>
      </div>
    </div>
  );
};

export default UpdatePassword;
