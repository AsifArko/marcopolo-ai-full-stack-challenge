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


// Optimized Image Components and Utilities

import Image from "next/image";
import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  quality?: number;
  placeholder?: "blur" | "empty";
  blurDataURL?: string;
  sizes?: string;
  fill?: boolean;
  style?: React.CSSProperties;
  onClick?: () => void;
  onLoad?: () => void;
  onError?: () => void;
}

export function OptimizedImage({
  src,
  alt,
  width,
  height,
  className,
  priority = false,
  quality = 75,
  placeholder = "empty",
  blurDataURL,
  sizes,
  fill = false,
  style,
  onClick,
  onLoad,
  onError,
}: OptimizedImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleLoad = useCallback(() => {
    setIsLoading(false);
    onLoad?.();
  }, [onLoad]);

  const handleError = useCallback(() => {
    setIsLoading(false);
    setHasError(true);
    onError?.();
  }, [onError]);

  if (hasError) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-gray-100 text-gray-400",
          className
        )}
        style={fill ? { width: "100%", height: "100%" } : { width, height }}
      >
        <span className="text-sm">Failed to load image</span>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {isLoading && (
        <div
          className="absolute inset-0 bg-gray-200 animate-pulse"
          style={fill ? {} : { width, height }}
        />
      )}

      <Image
        src={src}
        alt={alt}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        fill={fill}
        priority={priority}
        quality={quality}
        placeholder={placeholder}
        blurDataURL={blurDataURL}
        sizes={sizes}
        style={style}
        onClick={onClick}
        onLoad={handleLoad}
        onError={handleError}
        className={cn(
          "transition-opacity duration-300",
          isLoading ? "opacity-0" : "opacity-100"
        )}
      />
    </div>
  );
}

// Avatar Image Component
interface AvatarImageProps {
  src: string;
  alt: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  fallback?: string;
}

const avatarSizes = {
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64,
};

export function AvatarImage({
  src,
  alt,
  size = "md",
  className,
  fallback,
}: AvatarImageProps) {
  const [hasError, setHasError] = useState(false);
  const avatarSize = avatarSizes[size];

  if (hasError && fallback) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-gray-200 text-gray-600 font-medium rounded-full",
          className
        )}
        style={{ width: avatarSize, height: avatarSize }}
      >
        {fallback}
      </div>
    );
  }

  return (
    <OptimizedImage
      src={src}
      alt={alt}
      width={avatarSize}
      height={avatarSize}
      className={cn("rounded-full object-cover", className)}
      onError={() => setHasError(true)}
      quality={90}
    />
  );
}

// Chart Background Image Component
interface ChartBackgroundImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function ChartBackgroundImage({
  src,
  alt,
  className,
}: ChartBackgroundImageProps) {
  return (
    <OptimizedImage
      src={src}
      alt={alt}
      fill
      className={cn("object-cover", className)}
      quality={60}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
    />
  );
}

// Campaign Preview Image Component
interface CampaignPreviewImageProps {
  src: string;
  alt: string;
  className?: string;
  onClick?: () => void;
}

export function CampaignPreviewImage({
  src,
  alt,
  className,
  onClick,
}: CampaignPreviewImageProps) {
  return (
    <OptimizedImage
      src={src}
      alt={alt}
      width={300}
      height={200}
      className={cn(
        "rounded-lg object-cover cursor-pointer hover:opacity-90 transition-opacity",
        className
      )}
      onClick={onClick}
      quality={80}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 300px"
    />
  );
}

// Hero Image Component
interface HeroImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function HeroImage({
  src,
  alt,
  className,
  priority = true,
}: HeroImageProps) {
  return (
    <OptimizedImage
      src={src}
      alt={alt}
      fill
      className={cn("object-cover", className)}
      priority={priority}
      quality={85}
      sizes="100vw"
    />
  );
}

// Image Gallery Component
interface ImageGalleryProps {
  images: Array<{
    src: string;
    alt: string;
    caption?: string;
  }>;
  className?: string;
}

export function ImageGallery({ images, className }: ImageGalleryProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",
        className
      )}
    >
      {images.map((image, index) => (
        <div key={index} className="space-y-2">
          <OptimizedImage
            src={image.src}
            alt={image.alt}
            width={300}
            height={200}
            className="rounded-lg object-cover"
            quality={75}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 300px"
          />
          {image.caption && (
            <p className="text-sm text-gray-600 text-center">{image.caption}</p>
          )}
        </div>
      ))}
    </div>
  );
}

// Image optimization utilities
export class ImageOptimizationUtils {
  /**
   * Generate responsive image sizes
   */
  static generateSizes(breakpoints: { [key: string]: string }): string {
    return Object.entries(breakpoints)
      .map(([breakpoint, size]) => `(max-width: ${breakpoint}) ${size}`)
      .join(", ");
  }

  /**
   * Generate blur data URL for placeholder
   */
  static generateBlurDataURL(width: number = 10, height: number = 10): string {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      ctx.fillStyle = "#f3f4f6";
      ctx.fillRect(0, 0, width, height);
    }

    return canvas.toDataURL();
  }

  /**
   * Get optimal image quality based on use case
   */
  static getOptimalQuality(
    useCase: "avatar" | "thumbnail" | "hero" | "gallery" | "chart"
  ): number {
    const qualityMap = {
      avatar: 90,
      thumbnail: 75,
      hero: 85,
      gallery: 80,
      chart: 60,
    };

    return qualityMap[useCase] || 75;
  }

  /**
   * Get optimal image dimensions based on container
   */
  static getOptimalDimensions(
    containerWidth: number,
    containerHeight: number,
    aspectRatio?: number
  ): { width: number; height: number } {
    if (aspectRatio) {
      const width = Math.min(containerWidth, containerHeight * aspectRatio);
      const height = width / aspectRatio;
      return { width: Math.round(width), height: Math.round(height) };
    }

    return { width: containerWidth, height: containerHeight };
  }

  /**
   * Check if image is WebP supported
   */
  static isWebPSupported(): boolean {
    if (typeof window === "undefined") return false;

    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;

    return canvas.toDataURL("image/webp").indexOf("data:image/webp") === 0;
  }

  /**
   * Get optimal image format
   */
  static getOptimalFormat(): "webp" | "avif" | "jpeg" {
    if (typeof window === "undefined") return "jpeg";

    // Check for AVIF support
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;

    if (canvas.toDataURL("image/avif").indexOf("data:image/avif") === 0) {
      return "avif";
    }

    // Check for WebP support
    if (this.isWebPSupported()) {
      return "webp";
    }

    return "jpeg";
  }
}

// Preload critical images
export function preloadCriticalImages(
  images: Array<{ src: string; as: "image" }>
) {
  if (typeof window === "undefined") return;

  images.forEach(({ src, as }) => {
    const link = document.createElement("link");
    link.rel = "preload";
    link.href = src;
    link.as = as;
    document.head.appendChild(link);
  });
}

// Image lazy loading hook
export function useImageLazyLoading(ref: React.RefObject<HTMLElement>) {
  const [isVisible, setIsVisible] = useState(false);

  React.useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [ref]);

  return isVisible;
}
