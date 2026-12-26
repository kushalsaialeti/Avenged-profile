import Image, { type ImageProps } from "next/image";

// Only optimize bundled artwork on this server. Editors can also use public
// Cloudinary assets and external URLs, which never enter the Next image proxy.
export function SiteImage({
  src,
  alt,
  width = 1200,
  height = 800,
  ...rest
}: Omit<ImageProps, "src"> & { src: string }) {
  const bundled = ["/kushal.jpeg", "/blush.webp", "/wish.webp"].includes(src);
  return (
    <Image
      {...rest}
      src={src}
      data-source={src}
      alt={alt}
      width={width}
      height={height}
      unoptimized={!bundled}
    />
  );
}
