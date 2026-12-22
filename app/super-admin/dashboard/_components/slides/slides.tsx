import InfoCard from "../info-card";
import { DASHBOARD_STATS } from "./slides-data";
import { STAT_ICON_MAP } from "./slides-icons";

export default function Slides() {
  return (
    <>
      {DASHBOARD_STATS.map((stat) => {
        const Icon = STAT_ICON_MAP[stat.icon];

        return (
          <InfoCard
            key={stat.id}
            title={stat.title}
            icon={Icon}
            value={stat.value}
            trend={stat.trend}
            href={stat.href}
          />
        );
      })}
    </>
  );
}
