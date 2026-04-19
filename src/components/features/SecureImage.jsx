import { useEffect, useMemo, useState } from "react";

const CDN_HOST = "cp-admin.afaqalsyola.com";

function isTargetCdn(url) {
  if (!url) return false;

  try {
    const parsedUrl = new URL(url);
    return parsedUrl.hostname.includes(CDN_HOST);
  } catch {
    return false;
  }
}

function buildImageUrl(url, options = {}) {
  if (!url) return url;
  if (!isTargetCdn(url)) return url;

  try {
    const parsedUrl = new URL(url);
    const cleanUrl = `${parsedUrl.origin}${parsedUrl.pathname}`;
    const searchParams = new URLSearchParams(parsedUrl.search);

    if (options.format) {
      searchParams.set("format", options.format);
    }

    if (options.width) {
      searchParams.set("width", String(options.width));
    }

    if (options.quality) {
      searchParams.set("quality", String(options.quality));
    }

    return `${cleanUrl}?${searchParams.toString()}`;
  } catch {
    return url;
  }
}

function buildSrcSet(
  url,
  widths = [640, 768, 1024, 1280, 1536, 1920],
  quality = 70,
  format = "webp"
) {
  if (!url || !isTargetCdn(url)) return undefined;

  return widths
    .map(
      (width) =>
        `${buildImageUrl(url, {
          format,
          width,
          quality,
        })} ${width}w`
    )
    .join(", ");
}

export default function SecureImage({
  src,
  alt = "صورة",
  className = "",
  fallback = "/images/logo.png",
  priority = false,
  loading,
  onLoad,
  onError,
  width,
  height,
  sizes,
  quality = 70,
  style,
  useSrcSet = true,
  responsiveWidths = [640, 768, 1024, 1280, 1536, 1920],
  format = "webp",
  decoding,
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const finalSrc = useMemo(() => {
    if (hasError) return fallback;

    if (isTargetCdn(src)) {
      return buildImageUrl(src, {
        format,
        width,
        quality,
      });
    }

    return src || fallback;
  }, [src, fallback, hasError, width, quality, format]);

  const finalSrcSet = useMemo(() => {
    if (hasError || !useSrcSet) return undefined;
    return buildSrcSet(src, responsiveWidths, quality, format);
  }, [src, hasError, useSrcSet, responsiveWidths, quality, format]);

  const finalLoading = loading || (priority ? "eager" : "lazy");

  return (
    <img
      src={finalSrc}
      srcSet={finalSrcSet}
      sizes={finalSrcSet ? sizes : undefined}
      alt={alt}
      className={className}
      width={width}
      height={height}
      draggable={false}
      loading={finalLoading}
      decoding={decoding || (priority ? "sync" : "async")}
      fetchPriority={priority ? "high" : "auto"}
      onLoad={onLoad}
      onError={(e) => {
        if (!hasError) setHasError(true);
        onError?.(e);
      }}
      style={style}
    />
  );
}
