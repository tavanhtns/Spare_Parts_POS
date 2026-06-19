type ClassValue = string | number | undefined | null | false | Record<string, boolean>;

export function cn(...classes: ClassValue[]): string {
  return classes
    .flatMap((c) => {
      if (!c && c !== 0) return [];
      if (typeof c === 'string' || typeof c === 'number') return [String(c)];
      if (typeof c === 'object') {
        return Object.entries(c as Record<string, boolean>)
          .filter(([, v]) => v)
          .map(([k]) => k);
      }
      return [];
    })
    .join(' ');
}
