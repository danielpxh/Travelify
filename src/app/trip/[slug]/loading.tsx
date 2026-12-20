import { Spinner } from "@/components/Spinner";

export default function TripLoading() {
  return (
    <div className="flex flex-grow items-center justify-center py-24">
      <Spinner label="Opening your trip…" />
    </div>
  );
}
