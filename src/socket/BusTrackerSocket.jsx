"use client";

import { setIsLoader } from "@/redux/slice";
import React, {
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useDispatch } from "react-redux";
import { io } from "socket.io-client";

const SOCKET_SERVER_URL = process.env.NEXT_PUBLIC_SOCKET_URL;

const BusTrackerSocket = forwardRef(
  (
    {
      busId,
      onGpsUpdate,
      onSnapshotUpdate,
      onDeviceStatusChange,
      onAckMessage,
    },
    ref
  ) => {
    const socketRef = useRef(null);
    const dispatch = useDispatch();
    useEffect(() => {
      socketRef.current = io(SOCKET_SERVER_URL, { transports: ["websocket"] });

      socketRef.current.on("connect", () => {
        console.log("✅ Connected:", socketRef.current.id);
      });

      socketRef.current.on("disconnect", () => {
        console.log("❌ Disconnected from socket server");
      });

      return () => {
        console.log("🔌 Disconnecting socket...");
        socketRef.current.disconnect();
      };
    }, []);

    // Subscribe to bus/device updates
    useEffect(() => {
      if (!socketRef.current) return;

      socketRef.current.off("iot:status");
      socketRef.current.on("iot:status", (data) => {
        console.log("📡 Status Update:", data);
        onDeviceStatusChange?.(data);
      });

      // 🟢 Listen for ACK messages
      socketRef.current.off("iot:ack");
      socketRef.current.on("iot:ack", (data) => {
        console.log("✅ ACK Received:", data);
        // if ok:true or message.clear_override:true → trigger callback
        if (data?.ok || data?.message?.clear_override) {
          console.log("🚀 Triggering getVehicles()");
          dispatch(setIsLoader(false));
          onAckMessage?.(); // call getVehicles() in parent
        }
      });
    }, [busId, onDeviceStatusChange, onAckMessage]);

    // Expose socket actions to parent
    useImperativeHandle(ref, () => ({
      // ✅ Turn ON
      turnOn(busId) {
        if (!socketRef.current) return;
        console.log("⚡ Turning ON:", busId);
        socketRef.current.emit("iot:bus_control", {
          busId,
          command: "force_on",
        });
        dispatch(setIsLoader(true));
      },

      // ✅ Turn OFF
      turnOff(busId) {
        if (!socketRef.current) return;
        console.log("📴 Turning OFF:", busId);
        socketRef.current.emit("iot:bus_control", {
          busId,
          command: "force_off",
        });
        dispatch(setIsLoader(true));
      },

      // ✅ Clear manual override
      clearOverride(busId) {
        if (!socketRef.current) return;
        console.log("🧹 Clearing override:", busId);
        socketRef.current.emit("iot:bus_control", {
          busId,
          command: "clear_override",
        });
      },

      // ✅ Update schedule
      updateSchedule(busId, schedule) {
        if (!socketRef.current) return;
        console.log("📅 Updating schedule for:", busId, schedule);
        socketRef.current.emit("iot:bus_control", {
          busId,
          command: "setschedule",
          payload: schedule,
        });
      },
    }));

    return null;
  }
);

export default BusTrackerSocket;
