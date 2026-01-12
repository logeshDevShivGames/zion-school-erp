"use client";
import { MapContainer, TileLayer, Marker, Popup, useMap, LayersControl } from "react-leaflet";
import { useEffect } from "react";
import L from "leaflet";
import { useSelector } from "react-redux";

const { BaseLayer } = LayersControl;

const busIcon = new L.Icon({
    iconUrl: "/images/student.png",
    iconSize: [30, 30],
    iconAnchor: [16, 32],
});

const schoolIcon = new L.Icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/8074/8074788.png",
    iconSize: [28, 30],
});

function RecenterMap({ position }) {
    const map = useMap();

    useEffect(() => {
        if (position) {
            map.setView(position, 15, { animate: true });
        }
    }, [position, map]);

    return null;
}

export default function StudentMap({ lastPosition }) {
    const schoolInfo = useSelector((state) => state.common.schoolInfo);

    const schoolPosition =
        schoolInfo?.latitude && schoolInfo?.longitude
            ? [schoolInfo.latitude, schoolInfo.longitude]
            : null;

    const mapCenter = schoolPosition || lastPosition;

    if (!mapCenter) return null;

    return (
        <div style={{ height: "60vh", width: "100%" }}>
            <MapContainer
                center={mapCenter}
                zoom={10}
                style={{ height: "100%", width: "100%" }}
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
                </LayersControl>

                {lastPosition && <RecenterMap position={lastPosition} />}

                {schoolPosition && (
                    <Marker position={schoolPosition} icon={schoolIcon}>
                        <Popup>School</Popup>
                    </Marker>
                )}

                {lastPosition && (
                    <Marker position={lastPosition} icon={busIcon}>
                        <Popup>Bus Current Location</Popup>
                    </Marker>
                )}
            </MapContainer>
        </div>
    );
}
