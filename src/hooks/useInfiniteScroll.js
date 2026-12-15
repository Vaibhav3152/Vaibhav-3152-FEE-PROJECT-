import { useRef, useEffect } from "react";

export function useInfiniteScroll(onReachEnd, canLoad) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const element = sentinelRef.current;
    if (!element || !canLoad) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) onReachEnd();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [canLoad, onReachEnd]);

  return sentinelRef;
}
