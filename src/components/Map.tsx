import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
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
  placeId?: string; // Google Places ID if available
}

interface MapProps {
  points: Point[];
  selectedPoint?: Point;
}

const MapWithReviews = ({ points, selectedPoint }: MapProps) => {
  const [isClient, setIsClient] = useState(false);

  const center: [number, number] =
    points.length > 0 ? [points[0].latitude, points[0].longitude] : [0, 0];

  useEffect(() => {
    setIsClient(true);
  }, []);

  const getGoogleMapsUrl = (point: Point) => {
    if (point.placeId) {
      return `https://www.google.com/maps/place/?q=place_id:${point.placeId}`;
    }
    return `https://www.google.com/maps/search/?api=&query=${point.latitude},${point.longitude}`;
  };

  if (!isClient) return null;

  return (
    <div className="relative w-full h-full dark:bg-gray-800">
      <MapContainer
        key={points.length}
        center={center}
        zoom={13}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.map((point, index) => (
          <Marker key={index} position={[point.latitude, point.longitude]}>
            <Popup>
              <div className="flex flex-col gap-2">
                <strong className="text-lg">{point.name}</strong>
                <p>{point.description}</p>
                <div className="flex flex-col gap-1">
                    <a
                    href={getGoogleMapsUrl(point)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-gray-800 text-white dark:text-black px-3 py-1 rounded text-sm text-center hover:bg-gray-700 dark:bg-gray-200 dark:hover:bg-gray-300"
                    >
                    View on Google Maps
                    </a>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapWithReviews;
