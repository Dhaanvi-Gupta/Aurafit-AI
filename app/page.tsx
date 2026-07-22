"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { getMatches } from "./jewelry_data";

function classifyFaceShape(landmarks, width, height) {
  const dist = (i1, i2) => {
    const p1 = landmarks[i1];
    const p2 = landmarks[i2];
    const dx = (p1.x - p2.x) * width;
    const dy = (p1.y - p2.y) * height;
    return Math.sqrt(dx * dx + dy * dy);
  };
  const faceLength = dist(10, 152);
  const cheekboneWidth = dist(234, 454);
  const jawWidth = dist(172, 397);
  const foreheadWidth = dist(71, 301);

  const lengthToWidth = faceLength / cheekboneWidth;
  const jawToCheek = jawWidth / cheekboneWidth;
  const foreheadToCheek = foreheadWidth / cheekboneWidth;
  const foreheadToJaw = foreheadWidth / jawWidth;

  if (lengthToWidth > 1.5) return "Oval";
  if (foreheadToJaw > 1.25) return "Heart";
  if (jawToCheek > 0.95 && lengthToWidth < 1.3) return "Square";
  if (foreheadToCheek < 0.85 && jawToCheek < 0.85) return "Diamond";
  return "Round";
}

function getMostCommon(arr) {
  const counts = {};
  let maxItem = arr[0];
  let maxCount = 0;
  for (const item of arr) {
    counts[item] = (counts[item] || 0) + 1;
    if (counts[item] > maxCount) {
      maxCount = counts[item];
      maxItem = item;
    }
  }
  return maxItem;
}

export default function Home() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const shapeHistoryRef = useRef([]);
  const [faceShape, setFaceShape] = useState("Detecting...");
  const [scriptsLoaded, setScriptsLoaded] = useState(0);
  const [matches, setMatches] = useState([]);
  const [alertShown, setAlertShown] = useState(false);

  useEffect(() => {
    if (scriptsLoaded < 3) return;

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

          const shape = classifyFaceShape(landmarks, canvasEl.width, canvasEl.height);
          shapeHistoryRef.current.push(shape);
          if (shapeHistoryRef.current.length > 20) {
            shapeHistoryRef.current.shift();
          }
          const stableShape = getMostCommon(shapeHistoryRef.current);
          setFaceShape(stableShape);
          setMatches(getMatches(stableShape));
          setAlertShown(true);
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
      <main className="flex min-h-screen flex-col items-center justify-center bg-black gap-4 py-8">
        <h1 className="text-white text-2xl font-bold">AuraFit AI — Face Mesh Test</h1>
        <p className="text-green-400 text-xl font-semibold">Detected Face Shape: {faceShape}</p>
        {alertShown && matches.length > 0 && (
          <div className="bg-yellow-400 text-black px-4 py-2 rounded-lg font-semibold text-sm animate-pulse">
            🔔 Associate Notified — Bringing SKUs: {matches.map((m) => m.sku).join(", ")}
          </div>
        )}
        <div className="relative">
          <video ref={videoRef} className="hidden" playsInline></video>
          <canvas ref={canvasRef} className="rounded-lg" />
        </div>
        <div className="grid grid-cols-3 gap-4 mt-4 max-w-3xl">
          {matches.map((item) => (
            <div key={item.sku} className="bg-white rounded-lg p-3 text-center shadow">
              <img src={item.image} alt={item.name} className="w-full h-32 object-cover rounded mb-2" />
              <p className="text-sm font-semibold">{item.name}</p>
              <p className="text-xs text-gray-500">{item.metal}</p>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}