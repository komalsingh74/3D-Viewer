
"use client";

import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  Bounds,
  useProgress,
} from "@react-three/drei";

import ModelLoader from "./ModelLoader";
import ModelErrorBoundary from "./ModelErrorBoundary";

interface ViewerCanvasProps {
  backgroundColor: string;
  wireframe: boolean;
  modelUrl: string;
}

function LoadingIndicator() {
  const { active, progress } = useProgress();

  if (!active) return null;

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
      <div className="bg-gray-900 text-white px-5 py-3 rounded-xl text-sm whitespace-nowrap">
        Loading model... {Math.round(progress)}%
      </div>
    </div>
  );
}

function ModelError() {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
      <div className="bg-red-950 text-red-300 px-5 py-4 rounded-xl text-sm text-center w-64">
        <p className="font-semibold mb-1">
          Model Loading Failed
        </p>
        <p className="text-xs">
          Please upload a valid GLB file.
        </p>
      </div>
    </div>
  );
}

export default function ViewerCanvas({
  backgroundColor,
  wireframe,
  modelUrl,
}: ViewerCanvasProps) {
  const [failedModelUrl, setFailedModelUrl] = useState<string | null>(null);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl">
      <Canvas
        camera={{
          position: [0, 0, 4],
          fov: 45,
          near: 0.1,
          far: 100,
        }}
        shadows="percentage"
        dpr={[1, 2]}
      >
        <color
          attach="background"
          args={[backgroundColor]}
        />

        <ambientLight intensity={1.2} />

        <directionalLight
          position={[5, 5, 5]}
          intensity={2}
          castShadow
        />

        <directionalLight
          position={[-5, 2, -5]}
          intensity={0.8}
        />

        <OrbitControls
          makeDefault
          enableRotate
          enableZoom
          enablePan
          minDistance={0.01}
        />

        <ModelErrorBoundary
          key={modelUrl}
          fallback={null}
          onError={() => setFailedModelUrl(modelUrl)}
        >
          <Suspense fallback={null}>
            <Bounds fit clip observe margin={1.3}>
              <ModelLoader
                modelUrl={modelUrl}
                wireframe={wireframe}
              />
            </Bounds>
          </Suspense>
        </ModelErrorBoundary>
      </Canvas>
      {failedModelUrl === modelUrl ? <ModelError /> : <LoadingIndicator />}
    </div>
  );
}
