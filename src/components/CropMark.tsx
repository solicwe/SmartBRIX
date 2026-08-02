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
  xs: 'w-6 h-6 text-[9px] rounded-[3px]',
  sm: 'w-8 h-8 text-[10px] rounded-[4px]',
  md: 'w-11 h-11 text-xs rounded-md',
  lg: 'w-16 h-16 text-base rounded-md',
};

/**
 * The visual stand in for a crop: a tinted swatch carrying a two letter code.
 * Replaces the fruit emoji the app used to print for the same job, which drew
 * differently on every platform and read as decoration rather than data.
 */
const CropMark = ({ crop, name, size = 'md', className = '' }: CropMarkProps) => {
  const meta: Crop = crop ? cropById(crop) : cropByName(name);

  return (
    <span
      className={`inline-flex items-center justify-center font-semibold readout select-none ${SIZES[size]} ${className}`}
      style={{
        backgroundColor: `hsl(${meta.tint} / 0.14)`,
        color: `hsl(${meta.tint})`,
        boxShadow: `inset 0 0 0 1px hsl(${meta.tint} / 0.28)`,
      }}
      title={meta.name}
      aria-label={meta.name}
    >
      {meta.code}
    </span>
  );
};

export default CropMark;
