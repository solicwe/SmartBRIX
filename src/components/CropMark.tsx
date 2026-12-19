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

const EMOJI: Record<Size, string> = { xs: 'text-sm', sm: 'text-base', md: 'text-2xl', lg: 'text-4xl' };

/** The crop's emoji on the crop's colour. */
const CropMark = ({ crop, name, size = 'md', className = '' }: CropMarkProps) => {
  const meta: Crop = crop ? cropById(crop) : cropByName(name);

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
      <span className={`leading-none ${EMOJI[size]}`}>{meta.emoji}</span>
    </span>
  );
};

export default CropMark;
