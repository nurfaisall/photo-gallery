import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 40);
}

const AVATAR_GRADS: [string, string][] = [
  ['#E8C5A8', '#A66B4B'],
  ['#D4DCE3', '#5A7A8E'],
  ['#1F2A36', '#3B5468'],
  ['#EFE6DD', '#8B6F47'],
  ['#C9D6CB', '#5A7560'],
  ['#F2D7C9', '#A65A4B'],
  ['#3A2D2A', '#8B5E48'],
  ['#B5C9D4', '#3D5D70'],
  ['#262528', '#4E4A56'],
  ['#9DB3A8', '#3F5A50'],
];

export function avatarGradient(seed: string | number): [string, string] {
  const s =
    typeof seed === 'number'
      ? seed
      : seed.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return AVATAR_GRADS[s % AVATAR_GRADS.length];
}

const PLACEHOLDER_GRADS: [string, string][] = [
  ['#E8C5A8', '#A66B4B'],
  ['#D4DCE3', '#5A7A8E'],
  ['#F0E4CF', '#C09B6E'],
  ['#1F2A36', '#3B5468'],
  ['#EFE6DD', '#8B6F47'],
  ['#2A2520', '#7A5E47'],
  ['#C9D6CB', '#5A7560'],
  ['#F4E3D7', '#D08770'],
];

export function photoGradient(seed: string): [string, string] {
  const s = seed.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return PLACEHOLDER_GRADS[s % PLACEHOLDER_GRADS.length];
}

export function formatRelativeDate(date: Date): string {
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}
