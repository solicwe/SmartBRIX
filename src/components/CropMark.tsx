import { Leaf } from 'lucide-react';
import { cropById, cropByName, type Crop } from '@/lib/crops';

type Size = 'xs' | 'sm' | 'md' | 'lg';

interface CropMarkProps {
  /** Crop id when you have it, otherwise pass a name and let it be matched. */
  crop?: string;
  name?: string;
  size?: Size;
  className?: string;
}

const SIZES: Record<Size, string> = {
  xs: 'w-6 h-6 rounded-[4px]',
  sm: 'w-8 h-8 rounded-md',
  md: 'w-11 h-11 rounded-lg',
  lg: 'w-16 h-16 rounded-xl',
};

const ICON: Record<Size, string> = { xs: 'w-3 h-3', sm: 'w-4 h-4', md: 'w-5 h-5', lg: 'w-7 h-7' };

/**
 * The picture for a crop: a real photo of the fruit when we have one, and a
 * plain leaf on the crop's colour otherwise.
 */
const CropMark = ({ crop, name, size = 'md', className = '' }: CropMarkProps) => {
  const meta: Crop = crop ? cropById(crop) : cropByName(name);

  if (meta.photo) {
    return (
      <img
        src={`${import.meta.env.BASE_URL}crops/${meta.id}.jpg`}
        alt={meta.name}
        title={meta.name}
        loading="lazy"
        draggable={false}
        className={`inline-block shrink-0 object-contain bg-white p-0.5 ring-1 ring-black/5 select-none ${SIZES[size]} ${className}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center select-none ${SIZES[size]} ${className}`}
      style={{
        backgroundColor: `hsl(${meta.tint} / 0.14)`,
        color: `hsl(${meta.tint})`,
        boxShadow: `inset 0 0 0 1px hsl(${meta.tint} / 0.28)`,
      }}
      title={meta.name}
      role="img"
      aria-label={meta.name}
    >
      <Leaf className={ICON[size]} />
    </span>
  );
};

export default CropMark;
