/**
 * @description: Shared string manipulation utilities
 */

/**
 * @description: Extract a 2-character uppercase initials string from a name (e.g. "John Doe" -> "JD")
 * @param {string | null} [name] - Full name string
 * @param {string} [fallback='UN'] - Default fallback if name is empty
 * @returns {string} 2-character uppercase initials
 */
export function getInitials(name?: string | null, fallback = 'UN'): string {
  if (!name || !name.trim()) return fallback;
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
