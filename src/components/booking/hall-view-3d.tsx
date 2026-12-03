"use client";

import { useProgress } from "@react-three/drei";
import { DoorOpen, Maximize2, Minimize2, Move, ScanEye } from "lucide-react";
import dynamic from "next/dynamic";
import type { HallSceneProps } from "./hall-scene";

const HallScene = dynamic(() => import("./hall-scene"), {
  ssr: false,
  loading: () => <Status label="Starting 3D view…" />,
});

function Status({ label }: { label: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[#05060a] text-[14px] text-white/60">
      {label}
    </div>
  );
}

function Progress() {
  const { active, progress } = useProgress();
  if (!active && progress >= 100) return null;
  return (
    <>
      <Status label={`Loading the hall… ${Math.round(progress)}%`} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/5">
        <div
          className="bg-success h-full transition-[width]"
          style={{ width: `${progress}%` }}
        />
      </div>
    </>
  );
}

const TOOL =
  "inline-flex h-10 items-center gap-1.5 rounded-full bg-black/60 px-3 text-[13px] font-medium text-white ring-1 ring-white/15 backdrop-blur-xl transition-colors hover:bg-white/15 sm:px-3.5";
const CHIP =
  "rounded-full bg-black/60 px-3 py-1.5 text-[12px] font-medium text-white/85 ring-1 ring-white/10 backdrop-blur-xl sm:text-[13px]";

/** Distance from a seat's eye point to the screen centre, and how far off-centre it sits. */
function seatStats(hall: HallSceneProps["hall"], seatId: string) {
  const s = hall.seats.find((x) => x.id === seatId);
  if (!s) return null;
  const [ex, ey, ez] = s.eye;
  const [cx, cy, cz] = hall.screen.center;
  const dist = Math.hypot(ex - cx, ey - cy, ez - cz);
  const off = Math.abs((Math.atan2(ex - cx, Math.abs(ez - cz)) * 180) / Math.PI);
  return { dist: dist.toFixed(1), off: Math.round(off) };
}

/** 3D hall with a status pill, seat facts and camera tools. Fills its parent. */
export function HallView3D({
  onLook,
  expanded,
  onToggleExpanded,
  ...scene
}: HallSceneProps & {
  onLook: (v: HallSceneProps["view"]) => void;
  expanded: boolean;
  onToggleExpanded: () => void;
}) {
  const { view } = scene;
  const stats = view.kind === "seat" ? seatStats(scene.hall, view.seatId) : null;
  const label =
    view.kind === "seat"
      ? `View from seat ${view.seatId}`
      : view.kind === "entrance"
        ? "Entrance · 5 steps up to the back row"
        : "Hall overview";

  return (
    <div className="relative size-full overflow-hidden bg-[#05060a]">
      <HallScene {...scene} />
      <Progress />

      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-3">
        <p
          aria-live="polite"
          className="flex items-center gap-2 rounded-full bg-black/60 px-3.5 py-2 text-[13px] font-semibold ring-1 ring-white/10 backdrop-blur-xl sm:text-[14px]"
        >
          <span className="bg-success size-1.5 rounded-full" aria-hidden />
          {label}
        </p>
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-label={expanded ? "Exit full screen" : "Full screen"}
          title={expanded ? "Exit full screen (Esc)" : "Full screen"}
          className={`${TOOL} pointer-events-auto`}
        >
          {expanded ? (
            <Minimize2 className="size-4" aria-hidden />
          ) : (
            <Maximize2 className="size-4" aria-hidden />
          )}
          <span className="hidden sm:inline">{expanded ? "Exit" : "Full screen"}</span>
        </button>
      </div>

      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-3">
        {stats ? (
          <ul className="flex flex-wrap gap-1.5">
            <li className={CHIP}>
              <b className="font-semibold text-white">{stats.dist} m</b> to screen
            </li>
            <li className={CHIP}>
              <b className="font-semibold text-white">{stats.off}°</b> off-centre
            </li>
          </ul>
        ) : (
          <p className="hidden items-center gap-1.5 pb-2 text-[12px] text-white/55 sm:flex">
            <Move className="size-3.5" aria-hidden /> Drag to look around
          </p>
        )}
        <div className="pointer-events-auto flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => onLook({ kind: "entrance" })}
            aria-label="View from the entrance"
            className={TOOL}
          >
            <DoorOpen className="size-4" aria-hidden />
            <span className="hidden sm:inline">Entrance</span>
          </button>
          <button
            type="button"
            onClick={() => onLook({ kind: "overview" })}
            aria-label="Hall overview"
            className={TOOL}
          >
            <ScanEye className="size-4" aria-hidden />
            <span className="hidden sm:inline">Overview</span>
          </button>
        </div>
      </div>
    </div>
  );
}
