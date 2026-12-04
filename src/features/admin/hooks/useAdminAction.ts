import { useState } from "react";
import { toast } from "sonner";
import { adminError } from "../utils/functions";

/** Runs one mutation at a time and reports its outcome. */
export const useAdminAction = () => {
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<unknown>, success: string, errors?: Record<number, string>) => {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      return true;
    } catch (error) {
      toast.error(adminError(error, errors));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { busy, run };
};
