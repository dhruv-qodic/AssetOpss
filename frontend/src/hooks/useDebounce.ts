import { useEffect, useState } from 'react';

/**
 * @description: Custom hook to debounce a value by a specified delay
 * @param {T} value - The value to debounce
 * @param {number} [delay=300] - The debounce delay in milliseconds
 * @returns {T} The debounced value
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default useDebounce;
