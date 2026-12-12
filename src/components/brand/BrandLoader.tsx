import { Logo } from "@/components/brand/Logo";

/**
 * Full-screen branded loading indicator shown during route transitions.
 * The logo pulses while a gradient progress bar animates across the top.
 */
export function BrandLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-background/80 backdrop-blur-sm">
      {/* Top progress bar */}
      <div className="absolute inset-x-0 top-0 h-1 overflow-hidden">
        <div className="h-full w-1/3 brand-gradient animate-loading-bar" />
      </div>

      <div className="animate-bounce">
        <Logo size={56} />
      </div>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
    </div>
  );
}

export default BrandLoader;
