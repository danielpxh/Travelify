import { Loader2 } from "lucide-react";

// Reusable loading indicator. Use it wherever content waits on a request.
export function Spinner({ label, className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground ${className}`} role="status">
      <Loader2 className="h-6 w-6 animate-spin" />
      {label && <span>{label}</span>}
    </div>
  );
}
