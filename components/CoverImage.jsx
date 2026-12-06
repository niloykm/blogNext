"use client";

import { useEffect, useState } from "react";

const DEFAULT_FALLBACK_SRC = "/images/blogs/serverless-mongoose.png";

/**
 * Renders a resilient cover image that swaps to a curated local fallback
 * if the primary image URL fails to load, never collapsing or hiding the box.
 */
export default function CoverImage({
  src,
  fallbackSrc = DEFAULT_FALLBACK_SRC,
  alt = "",
  className = "",
  loading = "eager",
}) {
  const safeFallback = fallbackSrc || DEFAULT_FALLBACK_SRC;
  const initialSrc = src && String(src).trim() ? String(src).trim() : safeFallback;

  const [currentSrc, setCurrentSrc] = useState(initialSrc);
  const [didFallback, setDidFallback] = useState(false);

  useEffect(() => {
    const nextSrc = src && String(src).trim() ? String(src).trim() : safeFallback;
    setCurrentSrc(nextSrc);
    setDidFallback(false);
  }, [src, safeFallback]);

  function handleError() {
    if (!didFallback && currentSrc !== safeFallback) {
      setDidFallback(true);
      setCurrentSrc(safeFallback);
    } else if (currentSrc !== DEFAULT_FALLBACK_SRC) {
      setDidFallback(true);
      setCurrentSrc(DEFAULT_FALLBACK_SRC);
    }
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={handleError}
      className={className}
    />
  );
}
