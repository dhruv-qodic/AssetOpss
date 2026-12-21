import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * @description: Merge and concatenate class names with Tailwind conflict resolution
 * @param {ClassValue[]} inputs - Class name values, conditions, or arrays
 * @returns {string} Merged class name string
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
