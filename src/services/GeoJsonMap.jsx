"use client";
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap, LayersControl } from "react-leaflet";
import { useEffect, useState } from "react";
import L from "leaflet";
import { useSelector } from "react-redux";

const { BaseLayer } = LayersControl;

const busIcon = new L.Icon({
  iconUrl: "/images/bus-start.png",
  iconSize: [40, 40],
  iconAnchor: [16, 32],
  className: "brightness-[100%] drop-shadow-[0_0_2px_black]",
});

const endBusIcon = new L.Icon({
  iconUrl: "/images/bus_end.png",
  iconSize: [40, 40],
  iconAnchor: [16, 32],
  className: "brightness-[100%] drop-shadow-[0_0_2px_black]",
});

const centerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/8074/8074788.png",
  iconSize: [28, 30],
});



function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      map.fitBounds(positions);
    }
  }, [positions, map]);
  return null;
}

function RecenterMap({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView(position, 15, { animate: true });
    }
  }, [position, map]);
  return null;
}

export default function GeoJsonMap({ geoJsonUrl, lastPosition }) {
  const [positions, setPositions] = useState([]);
  const [hasGeoJson, setHasGeoJson] = useState(false);
  const schoolInfo = useSelector((state) => state.common.schoolInfo);
  console.log("schoolInfo", schoolInfo,lastPosition)

  const defaultCenter = [schoolInfo?.latitude, schoolInfo?.longitude];
  // 12.909201142515776, 80.19515673577719

  useEffect(() => {
    if (!geoJsonUrl) {
      setHasGeoJson(false);
      return;
    }

    fetch(geoJsonUrl)
      .then((res) => res.json())
      .then((data) => {
        const coords = data.features
          .filter(
            (f) =>
              f.geometry.type === "Point" &&
              f.geometry.coordinates &&
              f.geometry.coordinates[0] !== null &&
              f.geometry.coordinates[1] !== null
          )
          .map((f) => [f.geometry.coordinates[1], f.geometry.coordinates[0]]); // [lat, lng]

        if (coords.length > 0) {
          setPositions(coords);
          setHasGeoJson(true);
        } else {
          setHasGeoJson(false);
        }
      })
      .catch((err) => {
        console.error("Error loading geojson:", err);
        setHasGeoJson(false);
      });
  }, [geoJsonUrl]);

  const centerPosition =
    hasGeoJson && positions.length > 0
      ? positions[positions.length - 1]
      : lastPosition?.[0] && lastPosition?.[1]
        ? lastPosition
        : defaultCenter;

  return (
    <div style={{ height: "60vh", width: "100%" }}>
      <MapContainer
        style={{ height: "100%", width: "100%" }}
        center={centerPosition}
        zoom={15}
        zoomControl={true}
        className="z-0"
      >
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

        {/* ✅ Recenter map whenever live position changes */}
        {!hasGeoJson && lastPosition && <RecenterMap position={lastPosition} />}

        {hasGeoJson && positions.length > 0 ? (
          <>
            <Polyline positions={positions} color="blue" weight={5} />
            <Marker position={positions[0]} icon={busIcon}>
              <Popup>Trip Start</Popup>
            </Marker>
            <Marker position={positions[positions.length - 1]} icon={endBusIcon}>
              <Popup>Bus Current Location</Popup>
            </Marker>
            <FitBounds positions={positions} />
          </>
        ) : lastPosition ? (
          <Marker position={lastPosition} icon={busIcon}>
            <Popup>Bus Current Location</Popup>
          </Marker>
        ) : (
          <Marker position={defaultCenter} icon={centerIcon}>
            <Popup>School</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
