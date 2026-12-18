import type { OrderStatus } from "@/db/schema";

export const STATUS_LABELS: Record<OrderStatus, string> = {
  waitlist: "Lista oczekujących",
  contacted: "Skontaktowano",
  done: "Zrealizowane",
  cancelled: "Anulowane",
};

export const STATUSES = Object.keys(STATUS_LABELS) as OrderStatus[];

export function isStatus(v: unknown): v is OrderStatus {
  return typeof v === "string" && v in STATUS_LABELS;
}

export function formatDateTime(d: Date) {
  return new Intl.DateTimeFormat("pl-PL", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Europe/Warsaw",
  }).format(d);
}
