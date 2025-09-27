/**
 * PROPRIETARY SOFTWARE - CODING CHALLENGE SUBMISSION
 * 
 * Copyright (c) 2025 Asif Imtiyaz Chowdhury. All rights reserved.
 * 
 * This software is proprietary and confidential. It is provided solely for 
 * evaluation purposes in connection with a coding challenge/technical assessment.
 * 
 * RESTRICTIONS:
 * - NO COMMERCIAL USE
 * - NO COPYING, MODIFICATION, OR DISTRIBUTION
 * - NO DERIVATIVE WORKS
 * - NO REVERSE ENGINEERING
 * 
 * By accessing this file, you agree to be bound by the terms of the LICENSE file.
 * Any unauthorized use is strictly prohibited and may result in legal action.
 */


// Lazy Loading Utilities and Hooks

import { useState, useEffect, useRef, useCallback, ReactNode } from "react";
import { cn } from "@/lib/utils";

// Intersection Observer hook for lazy loading
export function useIntersectionObserver(
  options: IntersectionObserverInit = {}
) {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [hasIntersected, setHasIntersected] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
        if (entry.isIntersecting && !hasIntersected) {
          setHasIntersected(true);
        }
      },
      {
        threshold: 0.1,
        rootMargin: "50px",
        ...options,
      }
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [options, hasIntersected]);

  return { ref, isIntersecting, hasIntersected };
}

// Lazy component wrapper
interface LazyComponentProps {
  children: ReactNode;
  fallback?: ReactNode;
  className?: string;
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
}

export function LazyComponent({
  children,
  fallback = <div className="animate-pulse bg-gray-200 rounded h-32" />,
  className,
  threshold = 0.1,
  rootMargin = "50px",
  once = true,
}: LazyComponentProps) {
  const { ref, hasIntersected } = useIntersectionObserver({
    threshold,
    rootMargin,
  });

  return (
    <div ref={ref} className={className}>
      {hasIntersected || !once ? children : fallback}
    </div>
  );
}

// Lazy image component
interface LazyImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  placeholder?: string;
  threshold?: number;
  rootMargin?: string;
}

export function LazyImage({
  src,
  alt,
  width,
  height,
  className,
  placeholder,
  threshold = 0.1,
  rootMargin = "50px",
}: LazyImageProps) {
  const { ref, hasIntersected } = useIntersectionObserver({
    threshold,
    rootMargin,
  });

  return (
    <div ref={ref} className={className}>
      {hasIntersected ? (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      ) : (
        <div
          className="bg-gray-200 animate-pulse flex items-center justify-center"
          style={{ width, height }}
        >
          {placeholder && <span className="text-gray-400">{placeholder}</span>}
        </div>
      )}
    </div>
  );
}

// Lazy chart component
interface LazyChartProps {
  children: ReactNode;
  className?: string;
  threshold?: number;
  rootMargin?: string;
}

export function LazyChart({
  children,
  className,
  threshold = 0.1,
  rootMargin = "100px",
}: LazyChartProps) {
  const { ref, hasIntersected } = useIntersectionObserver({
    threshold,
    rootMargin,
  });

  return (
    <div ref={ref} className={className}>
      {hasIntersected ? (
        children
      ) : (
        <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-500">Loading chart...</p>
          </div>
        </div>
      )}
    </div>
  );
}

// Lazy table component
interface LazyTableProps {
  children: ReactNode;
  className?: string;
  threshold?: number;
  rootMargin?: string;
  rowCount?: number;
}

export function LazyTable({
  children,
  className,
  threshold = 0.1,
  rootMargin = "50px",
  rowCount = 5,
}: LazyTableProps) {
  const { ref, hasIntersected } = useIntersectionObserver({
    threshold,
    rootMargin,
  });

  return (
    <div ref={ref} className={className}>
      {hasIntersected ? (
        children
      ) : (
        <div className="space-y-2">
          {Array.from({ length: rowCount }).map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-full"></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Lazy list component
interface LazyListProps {
  children: ReactNode;
  className?: string;
  threshold?: number;
  rootMargin?: string;
  itemCount?: number;
}

export function LazyList({
  children,
  className,
  threshold = 0.1,
  rootMargin = "50px",
  itemCount = 3,
}: LazyListProps) {
  const { ref, hasIntersected } = useIntersectionObserver({
    threshold,
    rootMargin,
  });

  return (
    <div ref={ref} className={className}>
      {hasIntersected ? (
        children
      ) : (
        <div className="space-y-4">
          {Array.from({ length: itemCount }).map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="h-20 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Virtual scrolling hook for large lists
export function useVirtualScrolling({
  itemHeight,
  containerHeight,
  itemCount,
  overscan = 5,
}: {
  itemHeight: number;
  containerHeight: number;
  itemCount: number;
  overscan?: number;
}) {
  const [scrollTop, setScrollTop] = useState(0);

  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    itemCount - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
  );

  const visibleItems = Array.from(
    { length: endIndex - startIndex + 1 },
    (_, index) => startIndex + index
  );

  const totalHeight = itemCount * itemHeight;
  const offsetY = startIndex * itemHeight;

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  return {
    visibleItems,
    totalHeight,
    offsetY,
    handleScroll,
  };
}

// Virtual list component
interface VirtualListProps<T> {
  items: T[];
  itemHeight: number;
  containerHeight: number;
  renderItem: (item: T, index: number) => ReactNode;
  className?: string;
  overscan?: number;
}

export function VirtualList<T>({
  items,
  itemHeight,
  containerHeight,
  renderItem,
  className,
  overscan = 5,
}: VirtualListProps<T>) {
  const { visibleItems, totalHeight, offsetY, handleScroll } =
    useVirtualScrolling({
      itemHeight,
      containerHeight,
      itemCount: items.length,
      overscan,
    });

  return (
    <div
      className={cn("overflow-auto", className)}
      style={{ height: containerHeight }}
      onScroll={handleScroll}
    >
      <div style={{ height: totalHeight, position: "relative" }}>
        <div
          style={{
            transform: `translateY(${offsetY}px)`,
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
          }}
        >
          {visibleItems.map((index) => (
            <div key={index} style={{ height: itemHeight }}>
              {renderItem(items[index], index)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Lazy route component
interface LazyRouteProps {
  children: ReactNode;
  fallback?: ReactNode;
  threshold?: number;
  rootMargin?: string;
}

export function LazyRoute({
  children,
  fallback = (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-500">Loading page...</p>
      </div>
    </div>
  ),
  threshold = 0.1,
  rootMargin = "100px",
}: LazyRouteProps) {
  const { ref, hasIntersected } = useIntersectionObserver({
    threshold,
    rootMargin,
  });

  return <div ref={ref}>{hasIntersected ? children : fallback}</div>;
}

// Progressive loading hook
export function useProgressiveLoading<T>(
  loadFunction: () => Promise<T>,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await loadFunction();
      setData(result);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, dependencies);

  return { data, loading, error, load };
}

// Lazy loading with retry
export function useLazyLoadingWithRetry<T>(
  loadFunction: () => Promise<T>,
  maxRetries: number = 3
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await loadFunction();
      setData(result);
      setRetryCount(0);
    } catch (err) {
      if (retryCount < maxRetries) {
        setRetryCount((prev) => prev + 1);
        setTimeout(() => load(), 1000 * retryCount); // Exponential backoff
      } else {
        setError(err as Error);
      }
    } finally {
      setLoading(false);
    }
  }, [loadFunction, retryCount, maxRetries]);

  return { data, loading, error, retryCount, load };
}

// Preload hook for critical resources
export function usePreload(urls: string[]) {
  useEffect(() => {
    urls.forEach((url) => {
      const link = document.createElement("link");
      link.rel = "preload";
      link.href = url;
      link.as = "fetch";
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    });
  }, [urls]);
}

// Lazy loading performance monitor
export function useLazyLoadingPerformance() {
  const [metrics, setMetrics] = useState({
    loadTime: 0,
    intersectionTime: 0,
    renderTime: 0,
  });

  const startTime = useRef<number>(0);
  const intersectionTime = useRef<number>(0);

  const startLoading = useCallback(() => {
    startTime.current = performance.now();
  }, []);

  const markIntersection = useCallback(() => {
    intersectionTime.current = performance.now();
  }, []);

  const markRender = useCallback(() => {
    const renderTime = performance.now();
    const loadTime = renderTime - startTime.current;
    const intersectionDelay = intersectionTime.current - startTime.current;
    const renderDelay = renderTime - intersectionTime.current;

    setMetrics({
      loadTime,
      intersectionTime: intersectionDelay,
      renderTime: renderDelay,
    });
  }, []);

  return {
    metrics,
    startLoading,
    markIntersection,
    markRender,
  };
}
