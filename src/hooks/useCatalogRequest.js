import { useCallback, useEffect, useRef, useState } from "react";

function useCatalogRequest(request) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const controllerRef = useRef(null);

  const reload = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setLoading(true);
    setError("");

    try {
      const result = await request({ signal: controller.signal });
      setData(result);
    } catch (requestError) {
      if (requestError.name !== "AbortError") {
        setError(requestError.message || "Unable to load data.");
      }
    } finally {
      if (controllerRef.current === controller) setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void reload();
    });
    return () => {
      active = false;
      controllerRef.current?.abort();
    };
  }, [reload]);

  return { data, loading, error, reload };
}

export default useCatalogRequest;
