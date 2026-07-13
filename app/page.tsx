"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

export default function Home() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [scriptsLoaded, setScriptsLoaded] = useState(0);

  useEffect(() => {
    if (scriptsLoaded < 3) return; // wait for all 3 CDN scripts

    const faceMesh = new window.FaceMesh({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    });

    faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    faceMesh.onResults((results) => {
      const canvasEl = canvasRef.current;
      const videoEl = videoRef.current;
      if (!canvasEl || !videoEl) return;

      canvasEl.width = videoEl.videoWidth;
      canvasEl.height = videoEl.videoHeight;

      const ctx = canvasEl.getContext("2d");
      ctx.save();
      ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      ctx.drawImage(results.image, 0, 0, canvasEl.width, canvasEl.height);

      if (results.multiFaceLandmarks) {
        for (const landmarks of results.multiFaceLandmarks) {
          window.drawConnectors(ctx, landmarks, window.FACEMESH_TESSELATION, {
            color: "#00FF00",
            lineWidth: 0.5,
          });
          window.drawLandmarks(ctx, landmarks, { color: "#FF0000", radius: 1 });
        }
      }
      ctx.restore();
    });

    if (videoRef.current) {
      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => {
          await faceMesh.send({ image: videoRef.current });
        },
        width: 640,
        height: 480,
      });
      camera.start();
    }
  }, [scriptsLoaded]);

  return (
    <>
      <Script
        src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js"
        strategy="afterInteractive"
        onLoad={() => setScriptsLoaded((n) => n + 1)}
      />
      <Script
        src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js"
        strategy="afterInteractive"
        onLoad={() => setScriptsLoaded((n) => n + 1)}
      />
      <Script
        src="https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js"
        strategy="afterInteractive"
        onLoad={() => setScriptsLoaded((n) => n + 1)}
      />
      <main className="flex min-h-screen flex-col items-center justify-center bg-black gap-4">
        <h1 className="text-white text-2xl font-bold">AuraFit AI — Face Mesh Test</h1>
        <div className="relative">
          <video ref={videoRef} className="hidden" playsInline></video>
          <canvas ref={canvasRef} className="rounded-lg" />
        </div>
      </main>
    </>
  );
}