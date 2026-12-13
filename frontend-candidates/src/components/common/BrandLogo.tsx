import Image from 'next/image';
import Link from 'next/link';

interface BrandLogoProps {
  /** 'light' cho nền sáng (hiển thị trực tiếp), 'dark' cho nền tối (có nền trắng bo góc giúp logo rõ nét) */
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  onClick?: () => void;
  className?: string;
}

const SIZE_MAP = {
  sm: { width: 124, height: 32, imgClass: 'h-7 w-auto' },
  md: { width: 148, height: 38, imgClass: 'h-8 sm:h-9 w-auto' },
  lg: { width: 172, height: 44, imgClass: 'h-10 sm:h-11 w-auto' },
};

export default function BrandLogo({
  variant = 'light',
  size = 'md',
  href = '/',
  onClick,
  className = '',
}: BrandLogoProps) {
  const { width, height, imgClass } = SIZE_MAP[size];

  const logoElement = (
    <span
      className={`inline-flex items-center select-none transition-all duration-200 ${
        variant === 'dark'
          ? 'rounded-xl bg-white/95 px-3 py-1.5 shadow-md shadow-black/20 ring-1 ring-white/20 group-hover:bg-white'
          : ''
      }`}
    >
      <Image
        src="/logo-talentcore.png"
        alt="TalentCore"
        width={width}
        height={height}
        priority
        className={`${imgClass} object-contain`}
      />
    </span>
  );

  if (!href) {
    return <div className={`inline-flex items-center group ${className}`}>{logoElement}</div>;
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="TalentCore - Trang chủ"
      className={`inline-flex items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 rounded-xl ${className}`}
    >
      {logoElement}
    </Link>
  );
}
