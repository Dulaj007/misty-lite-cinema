"use client";

/*
 * The 3D hall (C1), ported from LiteCinemas-3D-Booking (`HallScene.tsx`).
 * - cinema_shell.glb: hall + curved SCREEN mesh (UV 0..1, u = 0 on the viewer's left)
 * - seat.glb:         one seat (node SEAT) + row-end armrest (node SEAT_END), drawn instanced
 * - seat positions / eye points come from the hall layout (three.js coordinates, metres)
 * three.js objects are mutable by design, so this file mutates memoised scene objects.
 */
/* eslint-disable react-hooks/immutability */

import { useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { animate } from "motion/react";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Hall3D } from "@/lib/types";

export type CameraView = { kind: "overview" } | { kind: "entrance" } | { kind: "seat"; seatId: string };

export interface HallSceneProps {
  hall: Hall3D;
  taken: string[];
  selected: string[];
  view: CameraView;
  /** Bump to replay the camera move even if `view` is unchanged. */
  viewNonce: number;
  screenImageUrl: string | null;
  screenTitle: string;
}

const OVERVIEW = {
  pos: new THREE.Vector3(5.2, 5.0, -16.2),
  target: new THREE.Vector3(-0.8, 1.2, -5.0),
};
const C_FREE = new THREE.Color(1, 1, 1);
const C_TAKEN = new THREE.Color(0.22, 0.22, 0.26);
const C_SEL = new THREE.Color(0.35, 1.7, 0.6);

/** The film on the screen: the movie's backdrop, cropped to the scope-shaped screen. */
function useScreenTexture(imageUrl: string | null, title: string) {
  const canvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 2048;
    c.height = 860;
    return c;
  }, []);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = false; // glTF UV convention
    t.anisotropy = 4;
    return t;
  }, [canvas]);

  useEffect(() => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const drawFallback = () => {
      const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
      g.addColorStop(0, "#1b1d26");
      g.addColorStop(1, "#07080c");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.font = "600 110px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(title, canvas.width / 2, canvas.height / 2, canvas.width * 0.85);
      texture.needsUpdate = true;
    };
    drawFallback();
    if (!imageUrl) return;
    let alive = true;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (!alive) return;
      // object-fit: cover
      const s = Math.max(canvas.width / img.width, canvas.height / img.height);
      const w = img.width * s;
      const h = img.height * s;
      ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
      texture.needsUpdate = true;
    };
    img.src = imageUrl;
    return () => {
      alive = false;
    };
  }, [canvas, texture, imageUrl, title]);

  return texture;
}

function Hall({ hall, taken, selected, screenImageUrl, screenTitle }: Omit<HallSceneProps, "view" | "viewNonce">) {
  const shell = useGLTF(hall.shellUrl, false, false);
  const seat = useGLTF(hall.seatUrl, false, false);
  const screenTex = useScreenTexture(screenImageUrl, screenTitle);
  const screenMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }),
    [screenTex],
  );

  useLayoutEffect(() => {
    shell.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh && o.name.startsWith("SCREEN")) mesh.material = screenMat;
    });
  }, [shell, screenMat]);

  // One InstancedMesh per seat primitive, one instance per seat.
  const { seatMeshes, endMeshes } = useMemo(() => {
    const m = new THREE.Matrix4();
    const build = (node: THREE.Object3D | undefined, positions: [number, number, number][], colored: boolean) => {
      const out: THREE.InstancedMesh[] = [];
      if (!node) return out;
      node.position.set(0, 0, 0);
      node.updateMatrixWorld(true);
      node.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mat = (mesh.material as THREE.MeshPhysicalMaterial).clone();
        if (mat.sheen > 0) {
          // three.js renders sheen stronger than Blender
          mat.sheenColor.multiplyScalar(0.35);
          mat.sheenRoughness = 0.6;
        }
        const im = new THREE.InstancedMesh(mesh.geometry, mat, positions.length);
        const local = mesh.matrixWorld.clone();
        positions.forEach((p, i) => {
          m.makeTranslation(p[0], p[1], p[2]).multiply(local);
          im.setMatrixAt(i, m);
          if (colored) im.setColorAt(i, C_FREE);
        });
        out.push(im);
      });
      return out;
    };
    return {
      seatMeshes: build(seat.scene.getObjectByName("SEAT"), hall.seats.map((s) => s.position), true),
      endMeshes: build(seat.scene.getObjectByName("SEAT_END"), hall.seatEnds, false),
    };
  }, [seat, hall]);

  useEffect(() => {
    const takenSet = new Set(taken);
    const selSet = new Set(selected);
    hall.seats.forEach((s, i) => {
      const c = selSet.has(s.id) ? C_SEL : takenSet.has(s.id) ? C_TAKEN : C_FREE;
      seatMeshes.forEach((im) => im.setColorAt(i, c));
    });
    seatMeshes.forEach((im) => {
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    });
  }, [taken, selected, hall, seatMeshes]);

  // Soft projector beam from the booth to the screen.
  const beam = useMemo(() => {
    if (!hall.projectorLens) return null;
    const L0 = new THREE.Vector3(...hall.projectorLens);
    const C = new THREE.Vector3(...hall.screen.center);
    const hw = hall.screen.width / 2;
    const hh = hall.screen.height / 2;
    const z = C.z + 0.35;
    const pts = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(
      ([x, y]) => new THREE.Vector3(C.x + x, C.y + y, z),
    );
    const pos: number[] = [];
    for (let i = 0; i < 4; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % 4];
      pos.push(L0.x, L0.y, L0.z, a.x, a.y, a.z, b.x, b.y, b.z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({
        color: 0xaec4ff,
        transparent: true,
        opacity: 0.035,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    );
  }, [hall]);

  return (
    <group>
      <primitive object={shell.scene} />
      {seatMeshes.map((im, i) => (
        <primitive key={`s${i}`} object={im} />
      ))}
      {endMeshes.map((im, i) => (
        <primitive key={`e${i}`} object={im} />
      ))}
      {beam && <primitive object={beam} />}
    </group>
  );
}

function Lights() {
  const spots = useMemo(() => {
    const out: { pos: [number, number, number]; target: THREE.Object3D }[] = [];
    for (const x of [-6.9, 6.9]) {
      for (const z of [-2.4, -5.6, -8.8, -12, -15.2, -18]) {
        const t = new THREE.Object3D();
        t.position.set(x * 0.8, 0, z);
        out.push({ pos: [x, 2.75, z], target: t });
      }
    }
    return out;
  }, []);
  return (
    <>
      <hemisphereLight args={[0x9ab6ff, 0x220a0c, 0.6]} />
      <ambientLight color={0x3050a0} intensity={0.3} />
      {[-3, -7.5, -12, -15.5, -18.4].map((z) => (
        <pointLight key={z} color={0x7fa0ff} intensity={6} distance={14} decay={1.6} position={[0, 6.2, z]} />
      ))}
      {[-6.5, 6.5].flatMap((x) =>
        [-4, -10, -15].map((z) => (
          <pointLight key={`${x}${z}`} color={0xff2010} intensity={3} distance={6} decay={2} position={[x, 3.5, z]} />
        )),
      )}
      {spots.map((s, i) => (
        <group key={i}>
          <primitive object={s.target} />
          <spotLight
            color={0xffe2b8}
            intensity={6}
            distance={7}
            angle={0.9}
            penumbra={0.6}
            decay={1.6}
            position={s.pos}
            target={s.target}
          />
        </group>
      ))}
      <pointLight color={0xc8d6ff} intensity={16} distance={22} decay={1.4} position={[0, 4, -2.8]} />
    </>
  );
}

/** Eased camera flights (overview / entrance / a seat's eye point) plus drag-to-look. */
function CameraRig({ hall, view, viewNonce }: { hall: Hall3D; view: CameraView; viewNonce: number }) {
  const { camera, gl } = useThree();
  const target = useRef(OVERVIEW.target.clone());
  const look = useRef({ yaw: 0, pitch: 0, dragging: false, x: 0, y: 0 });
  const dir = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    let pos = OVERVIEW.pos;
    let tgt = OVERVIEW.target;
    const screen = new THREE.Vector3(...hall.screen.center);
    if (view.kind === "seat") {
      const s = hall.seats.find((x) => x.id === view.seatId);
      if (s) {
        pos = new THREE.Vector3(...s.eye);
        tgt = screen;
      }
    }
    if (view.kind === "entrance" && hall.entranceDoor) {
      const d = new THREE.Vector3(...hall.entranceDoor);
      pos = new THREE.Vector3(d.x, d.y + 1.6, d.z + 0.4);
      tgt = new THREE.Vector3(d.x, d.y + 1.6, d.z + 8);
    }
    const p0 = camera.position.clone();
    const t0 = target.current.clone();
    look.current.yaw = 0;
    look.current.pitch = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const controls = animate(0, 1, {
      duration: reduce ? 0 : 1.7,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (k) => {
        camera.position.lerpVectors(p0, pos, k);
        camera.position.y += Math.sin(Math.PI * k) * 1.0; // gentle arc over the rows
        target.current.lerpVectors(t0, tgt, k);
      },
    });
    return () => controls.stop();
  }, [viewNonce, hall, view, camera]);

  useEffect(() => {
    const el = gl.domElement;
    const L = look.current;
    const down = (e: PointerEvent) => {
      L.dragging = true;
      L.x = e.clientX;
      L.y = e.clientY;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!L.dragging) return;
      L.yaw = Math.max(-1.3, Math.min(1.3, L.yaw + (e.clientX - L.x) * 0.004));
      L.pitch = Math.max(-0.7, Math.min(0.7, L.pitch + (e.clientY - L.y) * 0.004));
      L.x = e.clientX;
      L.y = e.clientY;
    };
    const up = () => {
      L.dragging = false;
      el.style.cursor = "grab";
    };
    el.style.cursor = "grab";
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl]);

  useFrame(() => {
    const L = look.current;
    if (!L.dragging) {
      L.yaw *= 0.995;
      L.pitch *= 0.995;
    }
    dir.subVectors(target.current, camera.position).normalize();
    const y = Math.atan2(dir.x, dir.z) + L.yaw;
    const p = Math.max(-1.2, Math.min(1.2, Math.asin(dir.y) + L.pitch));
    camera.lookAt(
      camera.position.x + Math.sin(y) * Math.cos(p),
      camera.position.y + Math.sin(p),
      camera.position.z + Math.cos(y) * Math.cos(p),
    );
  });
  return null;
}

/**
 * Keep a steady ~74° horizontal field of view (close to what you take in from a cinema
 * seat) whatever the panel's shape. A fixed vertical FOV would crop the screen's edges
 * in tall panels and look telescopic in wide ones.
 */
const H_FOV = (74 * Math.PI) / 180;
function ResponsiveFov() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useThree((s) => s.size);
  useEffect(() => {
    const aspect = width / Math.max(height, 1);
    const v = (2 * Math.atan(Math.tan(H_FOV / 2) / aspect) * 180) / Math.PI;
    camera.fov = Math.min(82, Math.max(48, v));
    camera.updateProjectionMatrix();
  }, [camera, width, height]);
  return null;
}

export default function HallScene(props: HallSceneProps) {
  const { view, viewNonce, ...hallProps } = props;
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, outputColorSpace: THREE.SRGBColorSpace }}
      camera={{ fov: 60, near: 0.05, far: 100, position: OVERVIEW.pos.toArray() }}
      onCreated={({ camera }) => camera.lookAt(OVERVIEW.target)}
      aria-hidden
    >
      <color attach="background" args={["#05060a"]} />
      <Lights />
      <Suspense fallback={null}>
        <Hall {...hallProps} />
      </Suspense>
      <ResponsiveFov />
      <CameraRig hall={props.hall} view={view} viewNonce={viewNonce} />
    </Canvas>
  );
}
