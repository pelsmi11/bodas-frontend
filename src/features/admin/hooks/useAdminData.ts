import { useCallback, useEffect, useState } from "react";
import { adminError } from "../utils/functions";

/** Loads on mount and whenever `load` changes; wrap `load` in useCallback. */
export const useAdminData = <T>(load: () => Promise<T>) => {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<{ load?: () => Promise<T>; data?: T; error: string }>({ error: "" });

  useEffect(() => {
    let cancelled = false;
    load().then(
      (data) => !cancelled && setState({ load, data, error: "" }),
      (error: unknown) => !cancelled && setState({ load, error: adminError(error) }),
    );
    return () => {
      cancelled = true;
    };
  }, [load, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  const current = state.load === load;
  return {
    data: current ? state.data : undefined,
    error: current ? state.error : "",
    loading: !current,
    reload,
  };
};
