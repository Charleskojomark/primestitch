import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export { calculateGuaranteedDelivery } from "./data";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format currency with Naira symbol and commas with tabular numbers
 * e.g. formatNaira(45000) -> "₦45,000"
 */
export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}

/**
 * Format date in clear custom made atelier fashion
 * e.g. "Friday, 14 Nov 2026" or "14 Nov 2026 • 2:00 PM WAT"
 */
export function formatDate(dateStr: string | Date, includeTime = false): string {
  const d = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  if (isNaN(d.getTime())) return dateStr as string;

  const dateFormatted = d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  if (!includeTime) return dateFormatted;

  const timeFormatted = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${dateFormatted} • ${timeFormatted} WAT`;
}

/**
 * Rewrite Cloudinary image/poster URLs to serve compressed WebP/AVIF at capped width
 */
export function optimizeCloudinaryImage(url?: string, maxWidth = 720): string | undefined {
  if (!url) return url;
  if (
    url.includes("res.cloudinary.com/") &&
    url.includes("/upload/") &&
    !url.includes("/upload/f_") &&
    !url.includes("/upload/c_")
  ) {
    return url.replace("/upload/", `/upload/f_auto,q_auto:good,c_limit,w_${maxWidth}/`);
  }
  return url;
}

/**
 * Rewrite Cloudinary video URLs for fast adaptive streaming & lower bitrate
 */
export function optimizeCloudinaryVideo(url?: string): string | undefined {
  if (!url) return url;
  if (
    url.includes("res.cloudinary.com/") &&
    url.includes("/video/upload/") &&
    !url.includes("/video/upload/f_") &&
    !url.includes("/video/upload/vc_")
  ) {
    return url.replace(
      "/video/upload/",
      "/video/upload/f_auto,q_auto:good,vc_auto,c_limit,w_720/"
    );
  }
  return url;
}
