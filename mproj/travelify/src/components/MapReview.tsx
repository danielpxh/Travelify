import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import axios from "axios";
import Image from "next/image";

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
  placeName?: string; // Name of the place if available
}

interface MapProps {
  points: Point[];
  selectedPoint?: Point;
}

interface PlaceDetails {
  rating: number;
  reviews: { author_name: string; text: string }[];
  photos: { photo_reference: string }[];
}

const MapWithReviews = ({ points }: MapProps) => {
  const [isClient, setIsClient] = useState(false);
  const [placeDetails, setPlaceDetails] = useState<{ [key: string]: PlaceDetails }>({});
  const [selectedPoint, setSelectedPoint] = useState<Point | null>(null);

  const center: [number, number] =
    points.length > 0 ? [points[0].latitude, points[0].longitude] : [0, 0];

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const fetchPlaceDetails = async (placeName: string) => {
      const apiKey = "AIzaSyAOVYRIgupAurZup5y1PRh8Ismb1A3lLao";
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${placeName}&inputtype=textquery&fields=rating,reviews,photos&key=${apiKey}`
      );
      return response.data.candidates[0];
    };

    points.forEach(async (point) => {
      if (point.placeName && !placeDetails[point.placeName]) {
        const details = await fetchPlaceDetails(point.placeName);
        setPlaceDetails((prevDetails) => ({
          ...prevDetails,
          [point.placeName as string]: details,
        }));
      }
    });
  }, [points, placeDetails]);

  const getGoogleMapsUrl = (point: Point) => {
    return `https://www.google.com/maps/search/?api=1&query=${point.latitude},${point.longitude}`;
  };

  if (!isClient) return null;

  return (
    <div className="relative w-full h-full">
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
        <Marker
        key={index}
        position={[point.latitude, point.longitude]}
        eventHandlers={{
          click: () => {
          setSelectedPoint(point);
          },
        }}
        >
        <Popup>
          <div className="flex flex-col gap-2 p-2 bg-white dark:bg-gray-800 text-black dark:text-white rounded shadow-md">
          <strong className="text-lg">{point.name}</strong>
          <p>{point.description}</p>
          <div className="flex flex-col gap-1">
            <a
            href={getGoogleMapsUrl(point)}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-blue-500 text-white px-3 py-1 rounded text-sm text-center hover:bg-blue-600 transition-colors"
            >
            View on Google Maps
            </a>
          </div>
          </div>
        </Popup>
        </Marker>
      ))}
      </MapContainer>
      {selectedPoint && (
      <div className="absolute bottom-0 left-0 right-0 bg-white p-4 shadow-lg z-10">
        <div className="container mx-auto">
        <h2 className="text-xl font-bold">{selectedPoint.name}</h2>
        <p>{selectedPoint.description}</p>
        {selectedPoint.placeName && placeDetails[selectedPoint.placeName] && (
          <div>
          <p>Rating: {placeDetails[selectedPoint.placeName].rating}</p>
          <div>
            {placeDetails[selectedPoint.placeName].photos?.map((photo, idx) => (
            <Image
              key={idx}
              src={`https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${photo.photo_reference}&key=YOUR_GOOGLE_PLACES_API_KEY`}
              alt="Place"
              className="w-full h-auto"
            />
            ))}
          </div>
          <div>
            {placeDetails[selectedPoint.placeName].reviews?.map((review, idx) => (
            <div key={idx} className="border-t pt-2 mt-2">
              <p><strong>{review.author_name}</strong></p>
              <p>{review.text}</p>
            </div>
            ))}
          </div>
          </div>
        )}
        </div>
      </div>
      )}
    </div>
  );
};

export default MapWithReviews;
