"use client";

import React, { useEffect, useRef, useState } from "react";
import { PlaceholderImage, AspectRatio } from "@/components/ui/PlaceholderImage";
import { cn, optimizeCloudinaryImage, optimizeCloudinaryVideo } from "@/lib/utils";

interface DesignMediaProps {
  src?: string;
  videoUrl?: string;
  alt: string;
  label?: string;
  dimensionsBadge?: string;
  aspectRatio?: AspectRatio;
  showBadge?: boolean;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  controls?: boolean;
}

/**
 * Renders compressed garment photography or an automatically playing, strictly
 * muted video reel whenever active (in viewport, hovered, or detail view).
 */
export function DesignMedia({
  src,
  videoUrl,
  alt,
  label,
  dimensionsBadge,
  aspectRatio = "3/4",
  showBadge = false,
  priority = false,
  className,
  imageClassName,
  controls = false,
}: DesignMediaProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isActive, setIsActive] = useState(controls || priority);

  const optimizedPoster = optimizeCloudinaryImage(src, priority ? 1080 : 720);
  const optimizedVideo = optimizeCloudinaryVideo(videoUrl);

  useEffect(() => {
    if (!optimizedVideo) return;
    if (controls) {
      setIsActive(true);
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setIsActive(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsActive(entry.isIntersecting);
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [optimizedVideo, controls]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !optimizedVideo) return;

    // Enforce muted state imperatively so Safari/Chrome allow silent autoplay
    video.defaultMuted = true;
    video.muted = true;

    if (isActive) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Ignore browser autoplay interruptions when tab is backgrounded
        });
      }
    } else {
      video.pause();
    }
  }, [isActive, optimizedVideo]);

  if (!optimizedVideo) {
    return (
      <PlaceholderImage
        src={src}
        alt={alt}
        aspectRatio={aspectRatio}
        label={label}
        dimensionsBadge={dimensionsBadge}
        category="garment"
        showBadge={showBadge}
        priority={priority}
        className={className}
        imageClassName={imageClassName}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsActive(true)}
      onFocus={() => setIsActive(true)}
      className={cn(
        "relative overflow-hidden bg-surface-muted select-none group",
        aspectRatio === "3/4" ? "aspect-[3/4]" : "aspect-square",
        className
      )}
    >
      <PlaceholderImage
        src={src}
        alt={alt}
        aspectRatio={aspectRatio}
        label={label}
        dimensionsBadge={dimensionsBadge}
        category="garment"
        priority={priority}
        className="w-full h-full"
      />
      <video
        ref={videoRef}
        src={isActive || controls ? optimizedVideo : undefined}
        poster={optimizedPoster}
        autoPlay
        muted
        loop
        playsInline
        controls={controls}
        preload={controls || priority ? "auto" : "none"}
        aria-label={alt}
        className={cn(
          "absolute inset-0 w-full h-full object-cover transition-transform duration-300",
          imageClassName
        )}
      />
    </div>
  );
}
