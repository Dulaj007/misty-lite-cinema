import type { Metadata } from "next";
import { ScheduleSection } from "@/components/schedule/schedule-section";
import { parseFormatParam } from "@/lib/format-param";
import { addDaysYmd, isYmd } from "@/lib/time";
import { getNextShowDate, getSchedule, getShowDates } from "@/server/queries";

export const metadata: Metadata = { title: "Schedule" };

export default async function SchedulePage({ searchParams }: PageProps<"/schedule">) {
  const sp = await searchParams;
  const dates = await getShowDates(7);
  const today = dates[0].date;
  const raw = typeof sp.date === "string" ? sp.date : undefined;
  const date =
    raw && isYmd(raw) && raw >= today && raw <= addDaysYmd(today, 13) ? raw : today;
  const format = parseFormatParam(sp.format);
  const rows = await getSchedule({ date, format });
  const next = rows.length ? null : await getNextShowDate(date, format);
  return (
    <div className="pt-6">
      <ScheduleSection
        dates={dates}
        initialDate={date}
        initialFormat={format}
        initialRows={rows}
        initialNextDate={next}
      />
    </div>
  );
}
