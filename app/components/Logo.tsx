import Image from 'next/image';

const logos = {
  onDark: { src: '/logos/svg/revlog-lockup-light-text.svg', width: 894, height: 240 },
  onLight: { src: '/logos/svg/revlog-lockup-dark-text.svg', width: 894, height: 240 },
  stacked: { src: '/logos/svg/revlog-lockup-stacked-dark-text.svg', width: 558, height: 525 },
};

export default function Logo({ variant, height }: { variant: keyof typeof logos; height: number }) {
  const { src, width, height: fullHeight } = logos[variant];
  return (
    <Image
      src={src}
      alt="RevLog"
      width={Math.round((width / fullHeight) * height)}
      height={height}
      loading="eager"
    />
  );
}
