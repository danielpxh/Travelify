import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icon
L.Icon.Default.prototype.options.iconRetinaUrl =
  "/assets/images/marker-icon-2x.png";
L.Icon.Default.prototype.options.iconUrl = "/assets/images/marker-icon.png";
L.Icon.Default.prototype.options.shadowUrl = "/assets/images/marker-shadow.png";

interface Point {
  latitude: number;
  longitude: number;
  name: string;
  description: string;
}

interface MapUpdaterProps {
  points: Point[];
  selectedPoint?: Point;
}

function MapUpdater({ points, selectedPoint }: MapUpdaterProps) {
  const map = useMap();

  useEffect(() => {
    if (points.length > 0) {
      const bounds = L.latLngBounds(
        points.map((point) => [point.latitude, point.longitude])
      );
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [points, map]);

  useEffect(() => {
    if (selectedPoint) {
      map.setView([selectedPoint.latitude, selectedPoint.longitude], 15);
    }
  }, [selectedPoint, map]);

  return null;
}

interface MapProps {
  points: Point[];
  selectedPoint?: Point;
}

export default function Map({ points, selectedPoint }: MapProps) {
  const [isClient, setIsClient] = useState(false);
  const center: [number, number] =
    points.length > 0 ? [points[0].latitude, points[0].longitude] : [0, 0];

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null;

  return (
    <MapContainer
      key={points.length} // Force re-render when points change
      center={center}
      zoom={13}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {points.map((point, index) => (
        <Marker key={index} position={[point.latitude, point.longitude]}>
          <Popup>
            <strong>{point.name}</strong>
            <br />
            {point.description}
          </Popup>
        </Marker>
      ))}
      <MapUpdater points={points} selectedPoint={selectedPoint} />
    </MapContainer>
  );
}
