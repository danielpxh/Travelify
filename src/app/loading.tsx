import { Spinner } from "@/components/Spinner";

// Shown inside the shared header and footer while a page loads.
export default function Loading() {
  return (
    <div className="flex flex-grow items-center justify-center py-24">
      <Spinner label="Loading…" />
    </div>
  );
}
