import HeaderPlusCTA from "@/components/common/header-plus-cta/header-plus-cta";
import { EnrollmentTrend } from "./_components/enrollment-trend";
import { AttendanceRate } from "./_components/attendance-rate";
import { RecentActivities } from "./_components/recent-activities";
import { UpcomingEvents } from "./_components/upcoming-events";
import { Slides } from "./_components/slides";
export default function Dashboard() {
  return (
    <div className="w-full">
      <HeaderPlusCTA header="Dashboard" className="mb-6" />
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] lg:grid-cols-[repeat(auto-fit,minmax(180px,236px))] gap-6">
          <Slides />
        </div>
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
