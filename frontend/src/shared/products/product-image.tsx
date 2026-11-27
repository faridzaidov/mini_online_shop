import { useState, type ReactNode } from 'react';

interface ProductImageProps {
  imageUrl: string;
  name: string;
  loading?: 'eager' | 'lazy';
  children?: ReactNode;
  className?: string;
}

export function ProductImage({
  imageUrl,
  name,
  loading,
  children,
  className = '',
}: ProductImageProps) {
  const [failedImage, setFailedImage] = useState<string>();

  return (
    <div
      className={`relative grid aspect-3/2 place-items-center bg-store-image text-sm leading-5 text-store-muted ${className}`}
    >
      {imageUrl && failedImage !== imageUrl ? (
        <img
          className="absolute inset-0 size-full object-contain p-3"
          src={imageUrl}
          alt={name}
          loading={loading}
          onError={() => setFailedImage(imageUrl)}
        />
      ) : (
        <span>Şəkil mövcud deyil</span>
      )}
      {children}
    </div>
  );
}
