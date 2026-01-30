"use client";
import { useEffect, useRef } from "react";

export default function CameraTest() {
  const videoRef = useRef(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        alert(videoRef.current);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();  // Ensures playback starts
          console.log("Camera stream started:", stream.getTracks());
        }
      } catch (err) {
        console.error("Camera error:", err);
      }
    };
    startCamera();
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <h1>Camera Test</h1>
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{ width: "400px", height: "300px", background: "black" }}
      ></video>
    </div>
  );
}
