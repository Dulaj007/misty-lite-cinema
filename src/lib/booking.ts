import type { TicketKind } from "@/lib/types";

/** Shared by the seat picker (client) and checkout validation (server). */
export const MAX_SEATS = 8;

export const TICKET_LABEL: Record<TicketKind, string> = {
  box: "Couple box",
  full: "Full",
  half: "Half",
};
