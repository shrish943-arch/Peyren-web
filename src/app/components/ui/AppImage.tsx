'use client';
import Image from 'next/image';

interface AppImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  unoptimized?: boolean;
  onClick?: () => void;
}

export default function AppImage({
  src,
  alt,
  width,
  height,
  className = '',
  priority = false,
  unoptimized = false,
  onClick,
}: AppImageProps) {
  return (
    <div
      className={`relative ${className}`}
      onClick={onClick}
      style={{ width: width ?? 'auto', height: height ?? 'auto' }}
    >
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        unoptimized={unoptimized}
        className="w-full h-full object-cover"
      />
    </div>
  );
}