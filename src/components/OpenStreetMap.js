"use client";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  LayersControl,
  useMap,
} from "react-leaflet";
import { useEffect, useState } from "react";
import L from "leaflet";
import { Tooltip } from "antd";
import { FaLocationArrow } from "react-icons/fa";
import { Edit, Eye } from "lucide-react";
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

export default function OpenStreetMap({ data, gpsData }) {
  console.log("asdfdsfsdfsdfsd", data, gpsData);
  const [snapshotPositions, setSnapshotPositions] = useState([]);
  const [gpsPositions, setGpsPositions] = useState({});
  const schoolInfo = useSelector((state) => state.common.schoolInfo);

  const [hasAdjustedBounds, setHasAdjustedBounds] = useState(false);

  useEffect(() => {
    if (Array.isArray(data) && data.length > 0) {
      const buses = data
        .map((bus) => {
          const mappedBus = {
            id: bus?.bus?.display_name,
            busId: bus?.deviceId,
            lat: bus?.lastPayloads?.gps?.lat,
            lon: bus?.lastPayloads?.gps?.lon,
            status: bus?.status,
          };
          return mappedBus;
        })
        .filter(
          (b) =>
            typeof b.lat === "number" &&
            !isNaN(b.lat) &&
            typeof b.lon === "number" &&
            !isNaN(b.lon)
        );

      setSnapshotPositions(buses);
    } else {
      setSnapshotPositions([]);
    }
  }, [data]);

  useEffect(() => {
    if (
      gpsData?.busId &&
      typeof gpsData?.gps?.lat === "number" &&
      typeof gpsData?.gps?.lon === "number"
    ) {
      setGpsPositions((prev) => ({
        ...prev,
        [gpsData.busId]: {
          id: gpsData?.device?.bus_name,
          busId: gpsData?.busId,
          lat: gpsData.gps.lat,
          lon: gpsData.gps.lon,
          status: "online",
        },
      }));
    }
  }, [gpsData]);

  const mergedMap = new Map();

  snapshotPositions.forEach((bus) => {
    mergedMap.set(bus.busId, bus);
  });
  Object.values(gpsPositions).forEach((bus) => {
    mergedMap.set(bus.busId, bus);
  });
  console.log("SHOWING DATAS IN MAP", mergedMap);

  const mergedPositions = Array.from(mergedMap.values());

  const center = [schoolInfo?.latitude, schoolInfo?.longitude];

  function calculateDistance(lat1, lon1, lat2, lon2) {
    const from = L.latLng(lat1, lon1);
    const to = L.latLng(lat2, lon2);
    return from.distanceTo(to);
  }

  function RecenterButton({ school, bus }) {
    const map = useMap();

    const handleClick = () => {
      if (bus) {
        const bounds = L.latLngBounds([school, bus]);
        map.fitBounds(bounds, { padding: [50, 50] });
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
    <MapContainer
      center={center}
      zoom={15}
      style={{ height: "400px", width: "100%" }}
      className="z-0">
      <FitBoundsToMarkers
        school={center}
        buses={mergedPositions}
        hasAdjustedBounds={hasAdjustedBounds}
        setHasAdjustedBounds={setHasAdjustedBounds}
      />
      <LayersControl position="topright">
        <BaseLayer name="OpenStreetMap">
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
        </BaseLayer>

        <BaseLayer name="Satellite">
          <TileLayer
            url="https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
            subdomains={["mt0", "mt1", "mt2", "mt3"]}
            attribution="&copy; <a href='https://www.google.com/maps'>Google Maps</a>"
          />
        </BaseLayer>

        <BaseLayer checked name="Terrain">
          <TileLayer
            url="https://{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}"
            subdomains={["mt0", "mt1", "mt2", "mt3"]}
            attribution="&copy; <a href='https://www.google.com/maps'>Google Maps</a>"
          />
        </BaseLayer>
        <button
          className="bg-red-500"
          onClick={() => map.setView(new L.latLng(13.003541, 79.244365), 5)}>
          recenter
        </button>
      </LayersControl>

      {mergedPositions.map((bus) => {
        const distance = calculateDistance(
          center[0],
          center[1],
          bus.lat,
          bus.lon
        );

        let displayDistance;
        if (distance < 1000) {
          displayDistance = `${Math.round(distance)} m away`;
        } else {
          displayDistance = `${(distance / 1000).toFixed(2)} km away`;
        }

        return (
          <Marker
            key={bus.busId}
            position={[bus.lat, bus.lon]}
            icon={bus.status === "online" ? busIcon : offlineBusIcon}>
            <Popup>
              <b>{bus.id}</b> <br />
              Lat : {bus.lat} <br />
              Lng : {bus.lon} <br />
              Distance away from school : {displayDistance}
            </Popup>
            <Tooltip direction="top" offset={[0, -20]} permanent>
              {displayDistance}
            </Tooltip>
          </Marker>
        );
      })}

      <Marker position={center} icon={centerIcon}>
        <Popup>You are viewing from here (map center)</Popup>
      </Marker>

      <RecenterButton school={center} bus={[13.003541, 79.244365]} />
    </MapContainer>
  );
}

function FitBoundsToMarkers({
  school,
  buses,
  hasAdjustedBounds,
  setHasAdjustedBounds,
}) {
  const map = useMap();

  useEffect(() => {
    if (hasAdjustedBounds || !buses || buses.length === 0) return;

    const bounds = L.latLngBounds([school]);
    buses.forEach((bus) => bounds.extend([bus.lat, bus.lon]));

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50] });
      setHasAdjustedBounds(true); // Prevent future runs
    }
  }, [buses, school, map, hasAdjustedBounds, setHasAdjustedBounds]);

  return null;
}
