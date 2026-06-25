import type { Photo } from "@/types";

export const pick = <T,>(arr: T[]): T => {
  return arr[Math.floor(Math.random() * arr.length)];
}

export const buildColumns = (photos: Photo[], count = 4): Photo[][] => {
  const cols: Photo[][] = Array.from({ length: count }, () => []);
  photos.forEach((p, i) => cols[i % count].push(p));
  return cols;
}
