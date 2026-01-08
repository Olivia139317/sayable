export const THEMES = [
  { name: 'indigo', label: 'Indigo', color: 'bg-indigo-500' },
  { name: 'blue', label: 'Blue', color: 'bg-blue-500' },
  { name: 'green', label: 'Green', color: 'bg-green-500' },
  { name: 'orange', label: 'Orange', color: 'bg-orange-500' },
  { name: 'rose', label: 'Rose', color: 'bg-rose-500' },
] as const;

export type Theme = typeof THEMES[number]['name'];
