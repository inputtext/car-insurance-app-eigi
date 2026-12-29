import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MutableRefObject,
  type PointerEvent,
  type WheelEvent,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, Html } from "@react-three/drei";
import * as Slider from "@radix-ui/react-slider";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import * as THREE from "three";

interface CarSceneProps {
  yaw: MutableRefObject<number>;
  pitch: MutableRefObject<number>;
  distance: MutableRefObject<number>;
  dragging: MutableRefObject<boolean>;
  swiftScene: THREE.Object3D | null;
}


function SuzukiSwiftModel({
  source,
  yaw,
  dragging,
}: {
  source: THREE.Object3D;
  yaw: MutableRefObject<number>;
  dragging: MutableRefObject<boolean>;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const preparedModel = useMemo(() => {
    const clone = source.clone(true);
    clone.updateMatrixWorld(true);

    const bounds = new THREE.Box3().setFromObject(clone);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const scale = 4.35 / Math.max(size.z, size.x);

    clone.scale.setScalar(scale);
    clone.position.set(
      -center.x * scale,
      -bounds.min.y * scale + 0.025,
      -center.z * scale,
    );

    clone.traverse((object) => {
      const mesh = object as THREE.Mesh;
      const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
      for (const material of materials) {
        for (const value of Object.values(material)) {
          if (value instanceof THREE.Texture) {
            value.anisotropy = 16;
            value.needsUpdate = true;
          }
        }
      }
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
        // Source model carries a Philippine plate; hide it for this demo.
        if (object.name.includes("Philippine_License_Plate")) object.visible = false;
      }
    });

    return clone;
  }, [source]);

  useFrame((_, delta) => {
    if (!dragging.current) yaw.current += delta * 0.13;
    if (groupRef.current) groupRef.current.rotation.y = yaw.current;
  });

  return (
    <group ref={groupRef}>
      <primitive object={preparedModel} dispose={null} />
    </group>
  );
}

function CameraRig({
  pitch,
  distance,
}: Pick<CarSceneProps, "pitch" | "distance">) {
  useFrame(({ camera }) => {
    const zoom = distance.current;
    camera.position.set(5.15 * (zoom / 7.1), 2.55 + pitch.current * 2.4, 5.85 * (zoom / 7.1));
    camera.lookAt(0, 0.93, 0);
  });
  return null;
}

function CarScene(props: CarSceneProps) {
  return (
    <>
      <ambientLight intensity={1.7} />
      <hemisphereLight args={["#fff6e8", "#c99a68", 1.6]} />
      <directionalLight position={[4, 7, 5]} intensity={2.6} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0002} />
      <directionalLight position={[-4, 3, -4]} intensity={1.1} color="#ffd9a8" />
      <pointLight position={[0, 4, 2]} intensity={0.9} color="#ffffff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <shadowMaterial opacity={0.13} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[2.5, 64]} />
        <meshBasicMaterial color="#f0b878" transparent opacity={0.15} />
      </mesh>
      {props.swiftScene ? (
        <Float speed={1.1} rotationIntensity={0.04} floatIntensity={0.12}>
          <SuzukiSwiftModel
            source={props.swiftScene}
            yaw={props.yaw}
            dragging={props.dragging}
          />
          <Html position={[0, 1.85, 0]} center distanceFactor={9} occlude={false}>
            <span className="car-html-label">Simulated · 3D</span>
          </Html>
        </Float>
      ) : null}
      <ContactShadows position={[0, 0.02, 0]} opacity={0.42} scale={9} blur={2.4} far={2.2} color="#5a3418" />
      <CameraRig pitch={props.pitch} distance={props.distance} />
    </>
  );
}

export function Vehicle3DViewer({ modelUrl = "/models/suzuki_swift.glb" }: { modelUrl?: string }) {
  const [swiftScene, setSwiftScene] = useState<THREE.Object3D | null>(null);
  const [assetStatus, setAssetStatus] = useState<"loading" | "loaded" | "missing">("loading");
  const [zoomLevel, setZoomLevel] = useState(65);
  const yaw = useRef(-0.55);
  const pitch = useRef(0.04);
  const distance = useRef(5.0);
  const dragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    let cancelled = false;
    setAssetStatus((prev) => (prev === "loaded" ? "loaded" : "loading"));
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);

    loader.load(
      modelUrl,
      (gltf) => {
        if (cancelled) return;
        setSwiftScene(gltf.scene);
        setAssetStatus("loaded");
      },
      undefined,
      (error) => {
        if (cancelled) return;
        console.error("3D model failed to load:", modelUrl, error);
        setAssetStatus("missing");
      },
    );

    return () => {
      cancelled = true;
    };
  }, [modelUrl]);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest("button")) return;
    dragging.current = true;
    lastPointer.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    const deltaX = event.clientX - lastPointer.current.x;
    const deltaY = event.clientY - lastPointer.current.y;
    yaw.current += deltaX * 0.009;
    pitch.current = THREE.MathUtils.clamp(pitch.current + deltaY * 0.004, -0.3, 0.38);
    lastPointer.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    event.preventDefault();
    applyZoom(zoomLevel - event.deltaY * 0.08);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") yaw.current -= 0.16;
    else if (event.key === "ArrowRight") yaw.current += 0.16;
    else if (event.key === "ArrowUp") pitch.current = THREE.MathUtils.clamp(pitch.current - 0.06, -0.3, 0.38);
    else if (event.key === "ArrowDown") pitch.current = THREE.MathUtils.clamp(pitch.current + 0.06, -0.3, 0.38);
    else return;
    event.preventDefault();
  }

  function applyZoom(level: number) {
    const clamped = THREE.MathUtils.clamp(level, 0, 100);
    setZoomLevel(clamped);
    distance.current = 8.6 - (clamped / 100) * 5.2;
  }

  function resetView() {
    yaw.current = -0.55;
    pitch.current = 0.04;
    applyZoom(65);
  }

  return (
    <div
      className={`vehicle-3d-viewer ${assetStatus === "loaded" ? "model-loaded" : ""}`}
      role="group"
      aria-label="Interactive 3D car preview. Drag to rotate, scroll to zoom, or use arrow keys."
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { dragging.current = false; }}
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
      onContextMenu={(event) => event.preventDefault()}
    >
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [5.15, 2.65, 5.85], fov: 30, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl, scene }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.12;
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
          const pmrem = new THREE.PMREMGenerator(gl);
          scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
          scene.environmentIntensity = 0.85;
        }}
        fallback={<div className="vehicle-3d-fallback">3D preview is not available in this browser.</div>}
      >
        <CarScene
          yaw={yaw}
          pitch={pitch}
          distance={distance}
          dragging={dragging}
          swiftScene={swiftScene}
        />
      </Canvas>

      {assetStatus === "loading" && (
        <div className="viewer-loading" role="status" aria-label="Loading 3D model">
          <span className="viewer-spinner" aria-hidden="true" />
          Loading car…
        </div>
      )}
      {assetStatus === "missing" && (
        <div className="viewer-model-hint" role="status">
          This 3D model could not be loaded; the form still works.
        </div>
      )}
      <button className="viewer-reset" type="button" onClick={resetView} aria-label="Reset 3D car view">
        <span aria-hidden="true">↺</span> Reset view
      </button>
      <div className="viewer-zoom" aria-label="Zoom controls">
        <button type="button" onClick={() => applyZoom(zoomLevel - 14)} aria-label="Zoom out">−</button>
        <Slider.Root className="radix-slider" value={[Math.round(zoomLevel)]} min={0} max={100} step={1} onValueChange={([v]) => applyZoom(v)} aria-label="Zoom level">
          <Slider.Track className="radix-slider-track"><Slider.Range className="radix-slider-range" /></Slider.Track>
          <Slider.Thumb className="radix-slider-thumb" />
        </Slider.Root>
        <button type="button" onClick={() => applyZoom(zoomLevel + 14)} aria-label="Zoom in">+</button>
      </div>
      <div className="viewer-instructions">
        <span className="viewer-drag-icon" aria-hidden="true">↔</span>
        Drag to rotate <span className="instruction-divider">·</span> Scroll to zoom
      </div>
    </div>
  );
}
