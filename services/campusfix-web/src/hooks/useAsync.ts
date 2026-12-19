import { useEffect, useState } from "react";

export function useAsync<T>(factory: () => Promise<T>, dependencies: unknown[] = []) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<Error>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    factory()
      .then((result) => active && setData(result))
      .catch((reason) => active && setError(reason instanceof Error ? reason : new Error(String(reason))))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
    // The caller supplies stable scalar dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  return { data, error, loading };
}
