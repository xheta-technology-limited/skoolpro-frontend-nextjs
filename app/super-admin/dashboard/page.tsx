import HeaderPlusCTA from "@/components/common/header-plus-cta/header-plus-cta";
import { EnrollmentTrend } from "./_components/enrollment-trend";
import { AttendanceRate } from "./_components/attendance-rate";
import { NoData } from "@/components/icons";
import { RecentActivities } from "./_components/recent-activities";
import { UpcomingEvents } from "./_components/upcoming-events";
export default function Dashboard() {
  return (
    <div className="w-full">
      <HeaderPlusCTA header="Dashboard" className="mb-6" />
      <div className="flex flex-col gap-6">
        <div className="grid gap-24"></div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(400px,1fr))] gap-6">
          <EnrollmentTrend />
          <AttendanceRate />
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(400px,1fr))] gap-6">
          <RecentActivities />
          <UpcomingEvents />
        </div>
      </div>
    </div>
  );
}
