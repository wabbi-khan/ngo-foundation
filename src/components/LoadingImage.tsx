"use client";

import Image, { type ImageProps } from "next/image";
import { Loader2 } from "lucide-react";
import { useState } from "react";

/**
 * next/image with a shimmer + spinner shown until the photo has arrived; the photo then fades in.
 * Load errors are passed on through `onError` so the caller can fall back to its illustration.
 */
export function LoadingImage({ className = "", onLoad, onError, alt, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {!loaded && (
        <span
          aria-hidden
          className="absolute inset-0 flex animate-shimmer items-center justify-center bg-[linear-gradient(110deg,var(--color-brand-100)_30%,var(--color-brand-50)_50%,var(--color-brand-100)_70%)] bg-[length:200%_100%] text-brand-500"
        >
          <Loader2 size={26} className="animate-spin" />
        </span>
      )}
      <Image
        {...props}
        alt={alt}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        onError={(e) => {
          setLoaded(true);
          onError?.(e);
        }}
        className={`${className} transition-[opacity,transform] duration-700 ease-out ${loaded ? "opacity-100" : "opacity-0"}`}
      />
    </>
  );
}
