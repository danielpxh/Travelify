import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const TripNotFound: React.FC = () => (
  <Card>
    <CardHeader>
      <CardTitle>Trip Not Found</CardTitle>
    </CardHeader>
    <CardContent>
      <p>Sorry, we couldn&apos;t find the trip you&apos;re looking for.</p>
    </CardContent>
  </Card>
);

export default TripNotFound;