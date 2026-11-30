/**
 * Generate a URL-safe lowercase slug from a lesson title.
 */
export const slugify = (text) => {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
};

/**
 * Format an ISO timestamp into a readable date string.
 */
export const formatDate = (isoString) => {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * getDifficultyBadgeClass is no longer used for styling in the new design —
 * difficulty appears inline in a plain mono metadata string.
 * Kept for import compatibility.
 */
export const getDifficultyBadgeClass = () => '';
