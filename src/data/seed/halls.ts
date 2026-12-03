import type {
  Availability,
  Hall3D,
  HallLayout,
  HallRow,
  HallSeat,
  SeatType,
  Vec3,
} from "@/lib/types";
import c1Raw from "../halls/c1-seats.json";

/*
 * Seat layouts for the three halls.
 * C1 comes from the Blender model of the real hall (LiteCinemas-3D-Booking, `seats.json`):
 *   210 seats, rows A-B couple boxes (LKR 900 a seat), rows C-K ODC (LKR 800 full / 400 half).
 * C2 and C3 are placeholder layouts until their halls are measured and modelled.
 */

interface RawSeat {
  id: string;
  row: string;
  number: number;
  type: string;
  position: number[];
  eye: number[];
  mapSide: string;
  pairId?: string;
}

const v3 = (a: number[]): Vec3 => [a[0], a[1], a[2]];
const byNumber = (a: HallSeat, b: HallSeat) => a.number - b.number;

function buildC1(): HallLayout {
  const raw = c1Raw.seats as RawSeat[];
  const toSeat = (s: RawSeat): HallSeat => ({
    id: s.id,
    row: s.row,
    number: s.number,
    type: s.type as SeatType,
    pairId: s.pairId ?? null,
  });
  const rows: HallRow[] = c1Raw.rowOrderBackToFront.map((row) => {
    const inRow = raw.filter((s) => s.row === row);
    return {
      row,
      type: inRow[0].type as SeatType,
      left: inRow.filter((s) => s.mapSide === "left").map(toSeat).sort(byNumber),
      right: inRow.filter((s) => s.mapSide === "right").map(toSeat).sort(byNumber),
    };
  });
  const view3d: Hall3D = {
    shellUrl: "/models/c1/cinema_shell.glb",
    seatUrl: "/models/c1/seat.glb",
    screen: {
      center: v3(c1Raw.screen.center),
      width: c1Raw.screen.width,
      height: c1Raw.screen.height,
    },
    projectorLens: c1Raw.projectorLens ? v3(c1Raw.projectorLens) : null,
    entranceDoor: c1Raw.entrance ? v3(c1Raw.entrance.door) : null,
    seats: raw.map((s) => ({ id: s.id, position: v3(s.position), eye: v3(s.eye) })),
    seatEnds: c1Raw.seatEnds.map(v3),
  };
  return {
    screenId: "hall-c1",
    name: "C1",
    rows,
    prices: {
      box: c1Raw.categories.BOX.price,
      full: c1Raw.categories.ODC.price,
      half: c1Raw.categories.ODC.halfPrice,
    },
    seatCount: raw.length,
    view3d,
  };
}

/** Rectangular placeholder hall: `[row, seatsLeft, seatsRight]`, back row first. */
function buildSimple(
  screenId: string,
  name: string,
  spec: [string, number, number][],
  prices: { full: number; half: number },
): HallLayout {
  let seatCount = 0;
  const rows: HallRow[] = spec.map(([row, l, r]) => {
    const seat = (n: number): HallSeat => ({
      id: `${row}${n}`,
      row,
      number: n,
      type: "ODC",
      pairId: null,
    });
    seatCount += l + r;
    return {
      row,
      type: "ODC",
      left: Array.from({ length: l }, (_, i) => seat(i + 1)),
      right: Array.from({ length: r }, (_, i) => seat(l + i + 1)),
    };
  });
  return { screenId, name, rows, prices: { box: null, ...prices }, seatCount, view3d: null };
}

const rowsOf = (letters: string, l: number, r: number) =>
  letters.split("").map((row): [string, number, number] => [row, l, r]);

export const hallLayouts: Record<string, HallLayout> = {
  "hall-c1": buildC1(),
  "hall-c2": buildSimple(
    "hall-c2",
    "C2",
    [...rowsOf("ABCDEFGH", 7, 7), ...rowsOf("IJ", 5, 5)],
    { full: 1000, half: 500 },
  ),
  "hall-c3": buildSimple(
    "hall-c3",
    "C3",
    [...rowsOf("ABCDEFGHIJ", 9, 9), ...rowsOf("KL", 7, 7)],
    { full: 1200, half: 600 },
  ),
};

/* ---------- Fake sales until Phase 3 inventory exists ---------- */

function hash(s: string) {
  let h = 2166136261;
  for (const c of s) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Seats other customers "already bought" for a show, matching its availability badge.
 * Couple boxes are sold as whole pairs. Deterministic per showtime.
 */
export function fakeTakenSeats(
  showtimeId: string,
  layout: HallLayout,
  availability: Availability,
): string[] {
  const share =
    availability === "SOLD_OUT"
      ? 1
      : availability === "ALMOST_FULL"
        ? 0.86
        : 0.12 + (hash(showtimeId) % 16) / 100;
  const taken: string[] = [];
  for (const r of layout.rows) {
    for (const s of [...r.left, ...r.right]) {
      const key = s.pairId ?? s.id;
      if ((hash(`${key}|${showtimeId}`) % 1000) / 1000 < share) taken.push(s.id);
    }
  }
  return taken;
}
