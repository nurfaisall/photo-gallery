import { avatarGradient } from '@/lib/utils';

interface AvatarProps {
  name?: string | null;
  seed?: string | number;
  src?: string | null;
  size?: number;
  className?: string;
}

export function Avatar({ name, seed, src, size = 36, className = '' }: AvatarProps) {
  const initial = (name || '?').trim()[0]?.toUpperCase() || '?';
  const [c1, c2] = avatarGradient(seed ?? name ?? '?');

  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt={name || ''}
        width={size}
        height={size}
        className={`avatar ${className}`}
        style={{ width: size, height: size, objectFit: 'cover' }}
      />
    );
  }

  return (
    <span
      className={`avatar ${className}`}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${c1}, ${c2})`,
        fontSize: size * 0.42,
      }}
    >
      {initial}
    </span>
  );
}
