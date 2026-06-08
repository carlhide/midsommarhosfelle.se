import { ImageHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';
import { User } from 'lucide-react';

interface AvatarProps extends ImageHTMLAttributes<HTMLImageElement> {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
}

const sizeClasses = {
  xs: 'h-6 w-6 text-xs',
  sm: 'h-8 w-8 text-sm',
  md: 'h-10 w-10 text-base',
  lg: 'h-12 w-12 text-lg',
  xl: 'h-16 w-16 text-xl',
};

export const Avatar = forwardRef<HTMLImageElement, AvatarProps>(
  ({ src, alt, name, size = 'md', shape = 'circle', className, ...props }, ref) => {
    const initials = name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-lg';
    const sizeClass = sizeClasses[size];

    const fallbackColors = [
      'bg-midsommar-green',
      'bg-midsommar-yellow',
      'bg-blue-500',
      'bg-purple-500',
      'bg-pink-500',
      'bg-orange-500',
      'bg-teal-500',
      'bg-indigo-500',
    ];

    const colorIndex = name ? name.charCodeAt(0) % fallbackColors.length : 0;
    const fallbackColor = fallbackColors[colorIndex];

    if (src) {
      return (
        <img
          ref={ref}
          src={src}
          alt={alt || name || 'Avatar'}
          className={clsx(sizeClass, shapeClass, 'object-cover', className)}
          {...props}
        />
      );
    }

    return (
      <div
        ref={ref}
        className={clsx(sizeClass, shapeClass, 'flex items-center justify-center font-medium text-white', fallbackColor, className)}
        aria-label={name || 'Användare'}
        {...props}
      >
        {initials ? (
          <span>{initials}</span>
        ) : (
          <User className="h-1/2 w-1/2" aria-hidden="true" />
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';