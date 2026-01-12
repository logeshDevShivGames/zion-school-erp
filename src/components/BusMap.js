"use client";

import { useEffect, useState, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  LayersControl,
  Tooltip,
  useMap,
  Polyline,
} from "react-leaflet";
import L from "leaflet";
import "leaflet-routing-machine";
import { FaLocationArrow } from "react-icons/fa";
import { useSelector } from "react-redux";

const { BaseLayer } = LayersControl;

const busIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/5045/5045444.png",
  iconSize: [32, 32],
  className: "brightness-[100%] drop-shadow-[0_0_2px_black]",
});

const offlineBusIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/5045/5045444.png",
  iconSize: [32, 32],
  className:
    "filter grayscale brightness-[100%] drop-shadow-[0_0_0_black] drop-shadow-[1px_0_0_black] drop-shadow-[-1px_0_0_black] drop-shadow-[0_1px_0_black] drop-shadow-[0_-1px_0_black]",
});

const centerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/8074/8074788.png",
  iconSize: [28, 30],
});

// Distance helpers
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const toRad = (deg) => (deg * Math.PI) / 180;

  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δφ = toRad(lat2 - lat1);
  const Δλ = toRad(lon2 - lon1);

  const a =
    Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // meters
}

function getDistance(coordA, coordB) {
  if (!coordA || !coordB) return 0;
  return calculateDistance(coordA[0], coordA[1], coordB[0], coordB[1]);
}

function Routing({ school, bus }) {
  const map = useMap();
  const [routeCoords, setRouteCoords] = useState([]);
  const lastBusRef = useRef(null);

  useEffect(() => {
    const [schoolLat, schoolLng] = school || [];
    const [busLat, busLng] = bus || [];

    if (!school || !bus) {
      setRouteCoords([]);
      return;
    }

    // Skip if bus hasn't moved
    const [prevLat, prevLng] = lastBusRef.current || [null, null];
    if (prevLat === busLat && prevLng === busLng) return;

    const fetchRoute = async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${schoolLng},${schoolLat};${busLng},${busLat}?overview=full&geometries=geojson`;

        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch route");

        const data = await res.json();
        if (!data.routes || !data.routes.length)
          throw new Error("No route found");

        const coords = data.routes[0].geometry.coordinates; // [lng, lat]
        const latLngs = coords.map(([lng, lat]) => [lat, lng]); // Convert for Leaflet

        setRouteCoords(latLngs);
        lastBusRef.current = [busLat, busLng];
      } catch (err) {
        console.error("Routing error:", err);
        setRouteCoords([]);
      }
    };

    fetchRoute();
  }, [school, bus]);

  return routeCoords.length > 0 ? (
    <Polyline
      positions={routeCoords}
      pathOptions={{ color: "blue", weight: 4 }}
    />
  ) : null;
}

export default function BusMap({ driver, busId, busPosition }) {
  const schoolInfo = useSelector((state) => state.common.schoolInfo);
  const center = [schoolInfo?.latitude, schoolInfo?.longitude];

  const [busCoords, setBusCoords] = useState(null);

  useEffect(() => {
    if (busPosition?.gps?.lat && busPosition?.gps?.lon) {
      setBusCoords([Number(busPosition.gps.lat), Number(busPosition.gps.lon)]);
    }
  }, [busPosition]);

  const formatDistance = (d) => {
    if (d < 1000) return `${Math.round(d)} m away`;
    return `${(d / 1000).toFixed(2)} km away`;
  };

  let displayDistance = "";
  if (busCoords) {
    const d = getDistance(center, busCoords);
    displayDistance = formatDistance(d);
  }

  function RecenterButton({ school, bus }) {
    const map = useMap();

    const handleClick = () => {
      if (bus) {
        // focus only on bus location
        map.setView(bus, 16); // zoom level 16 (adjust if needed)
      } else {
        map.setView(school, 15);
      }
    };

    return (
      <button
        onClick={handleClick}
        className="flex flex-row items-center gap-2 absolute bottom-4 right-4 z-[1000] bg-white shadow-md px-3 py-2 rounded-lg text-sm font-medium border border-gray-300 hover:bg-gray-100 transition text-blue-700">
        <FaLocationArrow />
        Re center
      </button>
    );
  }

  return (
    <div className="relative">
      <MapContainer
        center={center}
        zoom={13}
        style={{ height: "400px", width: "100%" }}
        className="min-h-[70vh] rounded-lg shadow-lg border z-0">
        <FitBoundsToMarkers school={center} bus={busCoords} />
        <LayersControl position="topright">
          <BaseLayer checked name="Terrain">
            <TileLayer
              url="https://{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}"
              subdomains={["mt0", "mt1", "mt2", "mt3"]}
            />
          </BaseLayer>
          <BaseLayer name="OpenStreetMap">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          </BaseLayer>
          <BaseLayer name="Satellite">
            <TileLayer
              url="https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
              subdomains={["mt0", "mt1", "mt2", "mt3"]}
            />
          </BaseLayer>

          <LayersControl.Overlay name="Traffic">
            <TileLayer
              url="https://{s}.google.com/vt/lyrs=h,traffic&x={x}&y={y}&z={z}"
              subdomains={["mt0", "mt1", "mt2", "mt3"]}
            />
          </LayersControl.Overlay>
        </LayersControl>

        {/* School Marker */}
        <Marker position={center} icon={centerIcon}>
          <Popup>School Location</Popup>
        </Marker>

        {/* Bus Marker */}
        {busCoords && (
          <Marker
            position={busCoords}
            icon={busPosition.offlinestatus ? offlineBusIcon : busIcon}>
            <Popup>
              <b>Bus Name:</b> {busPosition?.device?.bus_name}
              <br />
              <b>Distance from school:</b> {displayDistance}
            </Popup>
            {/* <Tooltip direction="top" offset={[0, -20]} permanent>
              {displayDistance}
            </Tooltip> */}
          </Marker>
        )}

        {busCoords && getDistance(center, busCoords) > 100 && (
          <Routing
            school={center}
            bus={busCoords}
            displayDistance={displayDistance}
          />
        )}
        <RecenterButton school={center} bus={busCoords} />
      </MapContainer>
    </div>
  );
}

function FitBoundsToMarkers({ school, bus }) {
  const map = useMap();
  const didFitRef = useRef(false);

  useEffect(() => {
    if (didFitRef.current || !school || !bus) return;

    const bounds = L.latLngBounds([school, bus]);

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50] });
      didFitRef.current = true;
    }
  }, [school, bus, map]);

  return null;
}
