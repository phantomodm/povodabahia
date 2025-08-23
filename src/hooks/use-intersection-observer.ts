
'use client';

import { useEffect, useRef } from 'react';

type UseIntersectionObserverOptions = {
  onIntersect: () => void;
} & IntersectionObserverInit;

export function useIntersectionObserver({
  onIntersect,
  threshold = 0.1,
  root = null,
  rootMargin = '0%',
}: UseIntersectionObserverOptions) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            onIntersect();
          }
        });
      },
      {
        threshold,
        root,
        rootMargin,
      }
    );

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [onIntersect, threshold, root, rootMargin]);

  return { ref };
}
