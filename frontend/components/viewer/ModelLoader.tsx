
"use client";

import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

interface ModelLoaderProps {
  modelUrl: string;
  wireframe: boolean;
}

export default function ModelLoader({
  modelUrl,
  wireframe,
}: ModelLoaderProps) {
  const { scene } = useGLTF(modelUrl);

  // Clone scene and materials to avoid modifying cached GLTF materials
  const model = useMemo(() => {
    const clonedScene = scene.clone(true);

    clonedScene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        if (Array.isArray(child.material)) {
          child.material = child.material.map((mat) => mat.clone());
        } else {
          child.material = child.material.clone();
        }

        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    return clonedScene;
  }, [scene]);

  // Toggle wireframe mode
  useEffect(() => {
    model.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const materials = Array.isArray(child.material)
          ? child.material
          : [child.material];

        materials.forEach((material) => {
          if ("wireframe" in material) {
            (material as THREE.MeshStandardMaterial).wireframe =
              wireframe;
          }
        });
      }
    });
  }, [model, wireframe]);

  return <primitive object={model} />;
}
