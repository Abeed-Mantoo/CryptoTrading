// Date formatting utilities
import { format, formatDistanceToNow } from "date-fns";

/**
 * Format timestamp to readable date string
 */
export function formatDate(timestamp: number): string {
  return format(new Date(timestamp), "MMM dd, yyyy HH:mm:ss");
}

/**
 * Format timestamp to relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(timestamp: number): string {
  return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
}

/**
 * Format timestamp to date only
 */
export function formatDateOnly(timestamp: number): string {
  return format(new Date(timestamp), "MMM dd, yyyy");
}



