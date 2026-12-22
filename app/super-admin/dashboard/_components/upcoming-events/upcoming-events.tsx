import Image from "next/image";
import Link from "next/link";
import { ArrowRight2, NotificationStatus } from "iconsax-reactjs";
import { Text } from "@/components/ui";
import Card from "../card";
import { UPCOMING_EVENTS, type UpcomingEvent } from "./upcoming-events-data";

const IS_EMPTY = true;

function EventRow({ event }: { event: UpcomingEvent }) {
  return (
    <li className="flex items-center gap-4 rounded-ml bg-primary-bg px-4 py-3.5">
      <NotificationStatus
        size={32}
        variant="Bulk"
        className="shrink-0 text-neutrals-800"
      />
      <div className="min-w-0 flex-1">
        <Text as="p" scale="content" className="text-neutrals-900">
          {event.title}
        </Text>
        <Text
          as="p"
          scale="caption"
          className="mt-1 truncate text-neutrals-700"
        >
          {event.description}
        </Text>
      </div>
    </li>
  );
}

export default function UpcomingEvents() {
  const events = IS_EMPTY ? [] : UPCOMING_EVENTS;
  const isEmpty = events.length === 0;

  return (
    <Card
      title="Upcoming Events"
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
            src="/icons/empty-states/no_notifications.svg"
            alt="No upcoming events"
            width={259}
            height={256}
            className="h-auto w-full max-w-64"
          />
          <div className="flex flex-col gap-1.5">
            <Text
              as="p"
              scale="highlight"
              weight="bold"
              className="text-neutrals-900"
            >
              No Upcoming Events Yet
            </Text>
            <Text as="p" scale="caption" className="text-neutrals-700">
              When you get notifications, they&apos;ll show up here
            </Text>
          </div>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {events.map((event) => (
            <EventRow key={event.id} event={event} />
          ))}
        </ul>
      )}
    </Card>
  );
}
