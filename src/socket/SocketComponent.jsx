import React, { useEffect, useRef } from "react";
import { io } from "socket.io-client";

const SOCKET_SERVER_URL = process.env.NEXT_PUBLIC_SOCKET_URL;

const SocketComponent = ({
  busId,
  onGpsUpdate,
  onSnapshotUpdate,
  onOnboardUpdate,
  tripId,
  onStudentUpdate,
}) => {
  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = io(SOCKET_SERVER_URL, { transports: ["websocket"] });

    socketRef.current.on("connect", () => {
      console.log("Connected:", socketRef.current.id);
    });

    return () => {
      console.log("Disconnecting socket...");
      socketRef.current.disconnect();
    };
  }, []);

  useEffect(() => {
    console.log("trip id changed", tripId);
  }, [tripId]);

  useEffect(() => {
    if (!socketRef.current) return;
    console.log(busId, tripId);

    if (busId && tripId) {
      console.log("Subscribing to student trip update:", busId, tripId);

      socketRef.current.off("iot:trip_update"); // clear previous listeners
      console.log("goign to subscribe student trip details");
      socketRef.current.on("iot:trip_update", (data) => {
        console.log("trip update studnet :", data);
        onOnboardUpdate?.(data);
      });
      socketRef.current.emit("subscribe_bus_trip", {
        bus: busId,
        trip_id: tripId,
      });
    } else if (busId) {
      console.log("Subscribing to single bus:", busId);
      socketRef.current.emit("subscribe_bus", { bus: busId });

      socketRef.current.off("iot:gps"); // clear previous listeners
      socketRef.current.on("iot:gps", (data) => {
        console.log("Single GPS:", data);
        onGpsUpdate?.(data);
      });
    } else {
      console.log("Subscribing to all buses");
      socketRef.current.emit("subscribe_bus", { bus: "all" });

      socketRef.current.off("iot:gps");
      socketRef.current.on("iot:gps", (data) => {
        console.log("GPS:", data);
        onGpsUpdate?.(data);
      });

      socketRef.current.off("iot:snapshot");
      socketRef.current.on("iot:snapshot", (data) => {
        console.log("Snapshot:", data);
        onSnapshotUpdate?.(data);
      });
    }
  }, [busId, tripId]);

  return null;
};

export default SocketComponent;
