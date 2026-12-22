import Image from "next/image";
import Link from "next/link";
import { ArrowRight2, NotificationBing } from "iconsax-reactjs";
import { Text } from "@/components/ui";
import Card from "../card";
import {
  RECENT_ACTIVITIES,
  type RecentActivity,
} from "./recent-activities-data";

const IS_EMPTY = true;

function ActivityRow({ activity }: { activity: RecentActivity }) {
  return (
    <li className="flex items-center gap-4 rounded-ml bg-primary-bg px-4 py-3.5">
      <NotificationBing
        size={32}
        variant="Bulk"
        className="shrink-0 text-neutrals-800"
      />
      <div className="min-w-0 flex-1">
        <Text as="p" scale="content" className="text-neutrals-900">
          {activity.title}
        </Text>
        <Text as="p" scale="caption" className="mt-1 text-neutrals-700">
          {activity.description}
        </Text>
      </div>
    </li>
  );
}

export default function RecentActivities() {
  const activities = IS_EMPTY ? [] : RECENT_ACTIVITIES;
  const isEmpty = activities.length === 0;

  return (
    <Card
      title="Recent Activities"
      titleComponent={
        <Link
          href="/super-admin/notifications"
          className="inline-flex shrink-0 items-center gap-1 rounded-round border border-grays-borders bg-white px-3 py-1.5 text-[0.75rem] text-neutrals-700 transition-colors hover:bg-primary-bg"
        >
          View more
          <ArrowRight2 variant="Bulk" size={12} />
        </Link>
      }
    >
      {isEmpty ? (
        <div className="mt-8 flex flex-col items-center gap-4 py-4 text-center">
          <Image
            src="/icons/empty-states/page_not_found.svg"
            alt="No recent activities"
            width={276}
            height={264}
            className="h-auto w-full max-w-64"
          />
          <div className="flex flex-col gap-1.5">
            <Text
              as="p"
              scale="highlight"
              weight="bold"
              className="text-neutrals-900"
            >
              No Recent Activities Yet
            </Text>
            <Text as="p" scale="caption" className="text-neutrals-700">
              Your recent platform activities, they&apos;ll show up here
            </Text>
          </div>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {activities.map((activity) => (
            <ActivityRow key={activity.id} activity={activity} />
          ))}
        </ul>
      )}
    </Card>
  );
}
