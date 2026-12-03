import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "LKR 1,600". Prices are whole rupees. */
export function formatMoney(amount: number, currency = "LKR") {
  return `${currency} ${amount.toLocaleString("en-US")}`;
}
