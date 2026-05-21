import type { Photo } from "@/types";

export function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function buildColumns(photos: Photo[], count = 4): Photo[][] {
  const cols: Photo[][] = Array.from({ length: count }, () => []);
  photos.forEach((p, i) => cols[i % count].push(p));
  return cols;
}
