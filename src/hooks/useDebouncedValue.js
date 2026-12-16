import { useEffect, useState } from "react";

/**
 * Delays updating a rapidly changing value (e.g., search query) to avoid
 * running 2,500-record filtering on every keystroke.
 */
export function useDebouncedValue(value, delayMs = 220) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
