import { useEffect, useRef } from "react";

/**
 * Calls onIntersect when the returned ref's element comes within rootMargin of the viewport.
 * The observer exists only while `enabled` is true and is disconnected on unmount.
 */
export function useIntersectionObserver<T extends Element>(
  onIntersect: () => void,
  enabled: boolean,
  rootMargin = "300px 0px",
) {
  const ref = useRef<T>(null);
  const callbackRef = useRef(onIntersect);

  useEffect(() => {
    callbackRef.current = onIntersect;
  });

  useEffect(() => {
    const node = ref.current;
    if (!enabled || !node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) callbackRef.current();
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, rootMargin]);

  return ref;
}
