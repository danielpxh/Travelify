import { TripCard } from "@/components/TripCard";

interface Trip {
  id: string;
  slug: string;
  name: string;
  created_at: string;
  days: number;
  from_place: string;
  to_place: string;
  type: string;
}

interface TripsListProps {
  trips: Trip[];
}

export default function TripsList({ trips }: TripsListProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {trips.map((trip) => (
        <TripCard key={trip.id} trip={trip} />
      ))}
    </div>
  );
}