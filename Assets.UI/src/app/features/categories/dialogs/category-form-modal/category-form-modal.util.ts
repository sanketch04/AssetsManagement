export function labelToCamelCaseKey(label: string): string {
  const words = label.replace(/[^a-zA-Z0-9\s]/g, ' ').trim().split(/\s+/);
  return words
    .map((w, idx) =>
      idx === 0
        ? w.toLowerCase()
        : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
    )
    .join('');
}
