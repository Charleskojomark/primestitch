"use client";

import React, { useState, useEffect, useRef } from "react";
import { Scissors, User, Camera, Layers, Shirt } from "lucide-react";
import { cn, optimizeCloudinaryImage } from "@/lib/utils";

export type AspectRatio = "3/4" | "1/1" | "16/9" | "4/3" | "custom";

interface PlaceholderImageProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt: string; // Required descriptive alt text for accessibility
  aspectRatio?: AspectRatio;
  dimensionsBadge?: string; // e.g. "1200 × 1600 px"
  label?: string; // e.g. "Garment Silhouette"
  category?: "garment" | "avatar" | "workshop" | "reference" | "fabric";
  rounded?: "none" | "sm" | "md" | "lg" | "full";
  imageClassName?: string;
  showBadge?: boolean;
  priority?: boolean;
}

const ASPECT_RATIO_CLASSES: Record<AspectRatio, string> = {
  "3/4": "aspect-[3/4]",
  "1/1": "aspect-square",
  "16/9": "aspect-[16/9]",
  "4/3": "aspect-[4/3]",
  custom: "",
};

const ROUNDED_CLASSES = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

export function PlaceholderImage({
  src,
  alt,
  aspectRatio = "3/4",
  dimensionsBadge,
  label,
  category = "garment",
  rounded = "sm",
  className,
  imageClassName,
  showBadge = false,
  priority = false,
  ...props
}: PlaceholderImageProps) {
  const optimizedSrc = optimizeCloudinaryImage(src, priority ? 1080 : 720);
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Sync load/error state if src changes or browser already cached the image before hydration
  useEffect(() => {
    setHasError(false);
    const img = imgRef.current;
    if (img && img.complete) {
      if (img.naturalWidth > 0) {
        setIsLoaded(true);
      } else {
        setIsLoaded(false);
      }
    } else {
      setIsLoaded(false);
    }
  }, [optimizedSrc]);

  const CategoryIcon =
    category === "avatar"
      ? User
      : category === "reference"
      ? Camera
      : category === "fabric"
      ? Layers
      : category === "garment"
      ? Scissors
      : Shirt;

  const defaultDimensions =
    dimensionsBadge ||
    (aspectRatio === "3/4"
      ? "1200 × 1600 px (3:4)"
      : aspectRatio === "1/1"
      ? "600 × 600 px (1:1)"
      : aspectRatio === "16/9"
      ? "1600 × 900 px (16/9)"
      : "800 × 600 px (4:3)");

  const isFullRound = rounded === "full";

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-surface-muted select-none group",
        ASPECT_RATIO_CLASSES[aspectRatio],
        ROUNDED_CLASSES[rounded],
        className
      )}
      {...props}
    >
      {/* Tailoring Placeholder Layer underneath while image loads or on error */}
      {(!optimizedSrc || hasError || !isLoaded) && (
        <div
          className={cn(
            "absolute inset-0 w-full h-full flex flex-col items-center justify-center p-4 text-center bg-surface-muted border-2 border-dashed border-border-seam transition-opacity",
            isFullRound ? "p-1" : "p-4"
          )}
          aria-label={alt}
          role="img"
        >
          <div className="flex flex-col items-center justify-center gap-1.5 max-w-[90%]">
            <div
              className={cn(
                "rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-border-subtle",
                isFullRound ? "w-8 h-8" : "w-10 h-10 sm:w-12 sm:h-12"
              )}
            >
              <CategoryIcon className={cn("stroke-[1.75]", isFullRound ? "w-4 h-4" : "w-5 h-5")} />
            </div>

            {!isFullRound && (
              <>
                <span className="font-display font-bold text-xs sm:text-sm text-primary line-clamp-1">
                  {label || alt}
                </span>

                <span className="font-mono text-[10px] text-text-muted bg-surface-card px-2 py-0.5 rounded-sm border border-border-subtle shadow-subtle">
                  {defaultDimensions}
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Actual Image layered cleanly on top */}
      {optimizedSrc && !hasError ? (
        <img
          ref={imgRef}
          src={optimizedSrc}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={cn(
            "absolute inset-0 w-full h-full object-cover transition-all duration-300",
            !isLoaded ? "opacity-0" : "opacity-100",
            imageClassName
          )}
        />
      ) : null}

      {/* Optional Corner Dimensions Badge */}
      {showBadge && !isFullRound && (
        <div className="absolute bottom-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity bg-primary/90 text-white px-2 py-0.5 rounded-sm text-[10px] font-mono tracking-wider shadow-subtle pointer-events-none">
          {defaultDimensions}
        </div>
      )}
    </div>
  );
}
