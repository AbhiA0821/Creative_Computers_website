import React, { Suspense, useEffect, useRef, useState } from 'react';

interface LazySectionProps {
  children: React.ReactNode;
  minHeightClass?: string;
}

/**
 * Defers mounting below-the-fold lazy React sections until the user scrolls near them
 * (rootMargin: 300px), keeping initial mobile JS & main-thread blocking minimal.
 */
export const LazySection: React.FC<LazySectionProps> = ({
  children,
  minHeightClass = 'min-h-[240px]',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || shouldMount) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldMount(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shouldMount]);

  return (
    <div ref={ref} className={!shouldMount ? minHeightClass : undefined}>
      {shouldMount ? (
        <Suspense fallback={<div className={`${minHeightClass} shimmer-skeleton opacity-20`} />}>
          {children}
        </Suspense>
      ) : null}
    </div>
  );
};
