/*
  What this file does:
  An image that never looks broken. If the picture cannot be loaded (for example you typed a wrong path
  in content.ts), it shows a small box that says "Image not found" with the path, so you can fix it quickly.
  It also builds the right web address for files in the "public" folder (see lib/assetUrl.ts).
  So in content.ts you write paths like "images/gym/pose1.jpg", with no slash at the start.
*/

import { useState } from "react";
import { assetUrl } from "../lib/assetUrl";

interface SafeImageProps {
  src: string; // the path inside the "public" folder, for example "images/gym/pose1.jpg"
  alt: string; // describes the picture for screen readers
  className?: string; // Tailwind classes for the picture
  loading?: "lazy" | "eager"; // "lazy" = load the picture only when it is near the screen
  width?: number;
  height?: number;
}

export default function SafeImage({ src, alt, className = "", loading = "lazy", width, height }: SafeImageProps) {
  // We remember which path failed. When the src changes, the old failure no longer counts.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={`${alt} (image not found)`}
        className={`${className} flex items-center justify-center border-dashed p-3 text-center text-sm text-muted`}
      >
        Image not found: {src}
      </div>
    );
  }

  return (
    <img
      src={assetUrl(src)}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      // onError runs when the browser cannot load the picture.
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
