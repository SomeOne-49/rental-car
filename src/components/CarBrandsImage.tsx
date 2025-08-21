import { carBrandImageURL } from '@/api/cars';
import React from 'react';

interface CarBrandProps {
  brandName: string;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

const CarBrandImage = ({ brandName, size = 'medium', className = '' }: CarBrandProps) => {
  const sizeClasses = {
    small: 'w-8 h-8',
    medium: 'w-10 h-10',
    large: 'w-16 h-16'
  };

  return (
    <div className={`inline-block ${className}`}>
      <img
        src={`${carBrandImageURL}/images/logos/${brandName.toLowerCase()}.png`}
        alt={`${brandName} logo`}
        className={`${sizeClasses[size]} rounded-lg bg-gray-50 object-contain`}
      />
    </div>
  );
};

export default CarBrandImage;
