import { NextResponse, type NextRequest } from "next/server";
import { addDaysYmd } from "@/lib/time";
import { scheduleQuerySchema } from "@/lib/schedule-query";
import { getNextShowDate, getSchedule, getToday } from "@/server/queries";

/** GET /api/showtimes?date=YYYY-MM-DD&format=IMAX&limit=6, used for client-side date switching. */
export async function GET(request: NextRequest) {
  const parsed = scheduleQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  }
  const today = getToday();
  const date = parsed.data.date ?? today;
  if (date < today || date > addDaysYmd(today, 13)) {
    return NextResponse.json({ error: "Date out of range" }, { status: 400 });
  }
  const format = parsed.data.format ?? null;
  const rows = await getSchedule({ date, format, limit: parsed.data.limit });
  const nextDate = rows.length ? null : await getNextShowDate(date, format);
  // Seat availability is never cached.
  return NextResponse.json(
    { date, rows, nextDate },
    { headers: { "Cache-Control": "no-store" } },
  );
}
