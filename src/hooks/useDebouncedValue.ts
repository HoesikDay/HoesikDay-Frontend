import { useEffect, useState } from "react";

/**
 * 값이 delay(ms) 동안 바뀌지 않으면 그때 돌려준다.
 * 검색창에 글자를 칠 때마다 API를 부르지 않고, 입력이 멈춘 뒤 한 번만 부르려고 쓴다
 */
export function useDebouncedValue<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
