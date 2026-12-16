"use client";
import { MiniSelector } from "@/components/common";
import HeaderPlusCTA from "@/components/common/header-plus-cta/header-plus-cta";
import { Button } from "@/components/ui/custom-button";
import { SearchInput } from "@/components/ui/form/input";
import { usePathname, useSearchParams } from "next/navigation";
import { AddSquare } from "iconsax-reactjs";
import { Suspense, useState } from "react";
import { Text } from "@/components/ui";
import { useProgressRouter } from "@/features/page-loader";
import AddResourceModal from "./_components/modals/add-resource";
import ToggleSwitch from "@/components/common/toggle-switch/toggle-switch";
import { useListResources } from "@/features/learning-resources/api/list-resources";
import { Spinner } from "@/components/animations";
import Main from "./_components/main";
import { NoData } from "@/components/icons";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LessonResources />
    </Suspense>
  );
}

function LessonResources() {
  const router = useProgressRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isAddResourceOpen = searchParams.get("modal") === "add-resource";

  const openAddResource = () => {
    router.push(`${pathname}?modal=add-resource`);
  };

  const closeAddResource = () => {
    router.replace(pathname);
  };

  const levelOptions = [{ value: "none", label: "Select level" }];
  const armOptions = [{ value: "all", label: "All arms" }];
  const topicOptions = [{ value: "all", label: "All topics" }];
  const kindOptions = [{ value: "all", label: "All kinds" }];

  const [searchFilter, setSearchFilter] = useState<string | undefined>(
    undefined
  );
  const serverData = useListResources({ q: searchFilter });

  return (
    <div>
      <AddResourceModal
        open={isAddResourceOpen}
        onOpenChange={(open) => {
          if (!open) closeAddResource();
        }}
      />
      <HeaderPlusCTA className="mb-6" header="Learning resource" variant="md">
        <Button
          onClick={openAddResource}
          leftIcon={
            <AddSquare variant="Bulk" size={20} className="text-base-white" />
          }
        >
          Add Resource
        </Button>
      </HeaderPlusCTA>

      <div className="flex items-center mb-6 justify-between gap-6 bg-white">
        <SearchInput
          className="flex-1 max-w-117.5 hidden md:block"
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          placeholder="Search name"
        />
        <div className="flex items-center gap-2 md:gap-6">
          <MiniSelector items={levelOptions} defaultValue={"all"} />
          <MiniSelector items={armOptions} defaultValue={"all"} />
          <MiniSelector items={topicOptions} defaultValue={"all"} />
          <MiniSelector items={kindOptions} defaultValue={"all"} />
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <ToggleSwitch label="Mine only" />
        <Text className="text-neutrals-700" scale={"caption"}>
          {"Showing {x} resources"}
        </Text>
      </div>

      <div className="w-full">
        {serverData.isLoading ? (
          <div className="w-full flex items-center justify-center py-7">
            <Spinner size={70} />
          </div>
        ) : serverData.error ? (
          <div className="w-fit mx-auto">
            {" "}
            <NoData
              variant="signal"
              title="Something went Wrong"
              subTitle={serverData.error.message || ""}
              className="w-97.5 h-143.75"
            />
            <Button
              className="mt-3 w-full"
              loading={serverData.isFetching}
              onClick={() => serverData.refetch()}
              size="lg"
            >
              Retry
            </Button>
          </div>
        ) : (
          <Main data={serverData} />
        )}
      </div>
    </div>
  );
}
