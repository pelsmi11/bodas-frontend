import { useEffect, useState } from "react";
import { CONFIRM_TIMEOUT_MS } from "../utils/constants";

/** First press asks, second press confirms; the question disappears if ignored. */
export const useConfirm = (onConfirm: () => void) => {
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    if (!asking) return;
    const timer = setTimeout(() => setAsking(false), CONFIRM_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [asking]);

  const press = () => {
    if (asking) onConfirm();
    setAsking(!asking);
  };

  return { asking, press };
};
