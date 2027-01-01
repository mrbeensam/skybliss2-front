export default function Logo({ light = false, className = 'h-11' }: { light?: boolean; className?: string }) {
  return <img src="/img/logo.png" alt="Sky Bliss Shipping Agency" width={720} height={187}
    className={`w-auto transition-[filter] duration-300 ${light ? 'brightness-0 invert' : ''} ${className}`} />;
}
