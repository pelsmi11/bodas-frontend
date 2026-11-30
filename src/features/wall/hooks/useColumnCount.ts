import { useSyncExternalStore } from "react";
import { columnCountFor } from "../utils/functions";

const subscribe = (onChange: () => void) => {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
};

/** Wall column count for the current viewport (1/2/3/4 at base/sm/md/lg). */
export const useColumnCount = (): number =>
  useSyncExternalStore(subscribe, () => columnCountFor(window.innerWidth), () => 4);
