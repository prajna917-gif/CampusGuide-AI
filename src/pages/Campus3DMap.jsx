import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html, Text, useGLTF } from "@react-three/drei";
import { useRef, useState, useEffect } from "react";
import * as THREE from "three";
import AppLayout from "../components/AppLayout";
import { Suspense } from "react";

// Floor data matching the building
const FLOORS = [
  { name: "Ground", rooms: [
    { id: "auditorium", name: "Auditorium", pos: [0, 0], size: [12, 8], color: 0x3b82f6, type: "public" },
    { id: "principal", name: "Principal Office", pos: [-10, 5], size: [6, 4], color: 0xf59e0b, type: "office" },
    { id: "office", name: "Office", pos: [-10, 0], size: [6, 4], color: 0xf59e0b, type: "office" },
    { id: "exam", name: "Exam Section", pos: [-4, 5], size: [6, 4], color: 0xf59e0b, type: "office" },
    { id: "accounts", name: "Account Section", pos: [2, 5], size: [6, 4], color: 0xf59e0b, type: "office" },
    { id: "library", name: "Library", pos: [8, -3], size: [10, 6], color: 0x3b82f6, type: "public" },
    { id: "admission", name: "Student Admission", pos: [5, -8], size: [6, 4], color: 0x10b981, type: "facility" },
    { id: "tapcell", name: "Tap Cell", pos: [10, -8], size: [6, 4], color: 0x10b981, type: "facility" },
  ]},
  { name: "First", rooms: [
    { id: "ece-hod", name: "ECE HOD", pos: [-12, 8], size: [4, 4], color: 0xa855f7, type: "dept" },
    { id: "ece-lab", name: "ECE Lab", pos: [-8, 8], size: [5, 5], color: 0x14b8a6, type: "lab" },
    { id: "cse-lab", name: "CSE Lab", pos: [-3, 8], size: [5, 5], color: 0x14b8a6, type: "lab" },
    { id: "cse-hod", name: "CSE HOD", pos: [2, 8], size: [4, 4], color: 0xa855f7, type: "dept" },
    { id: "301", name: "Classroom 301", pos: [8, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "302", name: "Classroom 302", pos: [13, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "303", name: "Classroom 303", pos: [18, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "cad-lab", name: "CAD Lab", pos: [23, 8], size: [4, 4], color: 0x14b8a6, type: "lab" },
    { id: "dean-hod", name: "Dean HOD", pos: [-10, -8], size: [4, 4], color: 0xa855f7, type: "dept" },
    { id: "faculty", name: "Faculty Chamber", pos: [-5, -8], size: [4, 4], color: 0xf59e0b, type: "office" },
  ]},
  { name: "Second", rooms: [
    { id: "physics-lab", name: "Physics Lab", pos: [-12, 8], size: [6, 5], color: 0x14b8a6, type: "lab" },
    { id: "ece-lab2", name: "ECE Lab", pos: [-6, 8], size: [5, 5], color: 0x14b8a6, type: "lab" },
    { id: "cse-mega", name: "CSE Mega Lab", pos: [0, 8], size: [5, 5], color: 0x14b8a6, type: "lab" },
    { id: "401", name: "Classroom 401", pos: [7, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "402", name: "Classroom 402", pos: [12, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "403", name: "Classroom 403", pos: [17, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "404", name: "Classroom 404", pos: [22, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "405", name: "Classroom 405", pos: [27, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "406", name: "Classroom 406", pos: [32, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "hod-ece", name: "HOD ECE", pos: [-10, -8], size: [4, 4], color: 0xa855f7, type: "dept" },
    { id: "power-supply", name: "Power Supply", pos: [-5, -8], size: [5, 4], color: 0x14b8a6, type: "lab" },
    { id: "hod-aiml", name: "HOD AIML", pos: [2, -8], size: [4, 4], color: 0xa855f7, type: "dept" },
  ]},
  { name: "Third", rooms: [
    { id: "chemistry", name: "Chemistry Dept", pos: [-12, 8], size: [5, 5], color: 0xa855f7, type: "dept" },
    { id: "faculty-room", name: "Faculty Room", pos: [-7, 8], size: [5, 5], color: 0xf59e0b, type: "office" },
    { id: "seminar", name: "Seminar Room", pos: [-2, 8], size: [4, 5], color: 0xec4899, type: "public" },
    { id: "501", name: "Classroom 501", pos: [4, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "502", name: "Classroom 502", pos: [9, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "503", name: "Classroom 503", pos: [14, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "504", name: "Classroom 504", pos: [19, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "506", name: "Classroom 506", pos: [24, 8], size: [4, 4], color: 0x3b82f6, type: "classroom" },
    { id: "washroom", name: "Wash Room", pos: [29, 8], size: [4, 4], color: 0x64748b, type: "facility" },
    { id: "maths", name: "Maths Dept", pos: [-10, -8], size: [5, 5], color: 0xa855f7, type: "dept" },
    { id: "cabin", name: "Cabin", pos: [-5, -8], size: [4, 4], color: 0xf59e0b, type: "office" },
    { id: "ece-dept", name: "ECE Dept", pos: [0, -8], size: [5, 5], color: 0xa855f7, type: "dept" },
  ]}
];

const TYPE_COLORS = {
  classroom: 0x3b82f6,
  lab: 0x14b8a6,
  office: 0xf59e0b,
  dept: 0xa855f7,
  public: 0x3b82f6,
  facility: 0x10b981,
  facility: 0x64748b,
};

const TYPE_LABELS = {
  classroom: "Classroom",
  lab: "Lab",
  office: "Office",
  dept: "Department",
  public: "Public Space",
  facility: "Facility",
};

function Building3D({ currentFloor, onRoomSelect, highlightedRoom, setHighlightedRoom }) {
  const floors = FLOORS;
  const rooms = floors[currentFloor]?.rooms || [];

  return (
    <group>
      {/* Floor slab */}
      <mesh receiveShadow position={[0, -0.1, 0]}>
        <boxGeometry args={[60, 0.2, 40]} />
        <meshStandardMaterial color={0xEEF1F6} roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Grid lines */}
      <group>
        {[...Array(61)].map((_, i) => (
          <line key={`gx${i}`} points={[
            new THREE.Vector3(i - 30, 0.01, -20),
            new THREE.Vector3(i - 30, 0.01, 20)
          ]} color={0xd2d9e6} lineWidth={1} />
        ))}
        {[...Array(41)].map((_, i) => (
          <line key={`gy${i}`} points={[
            new THREE.Vector3(-30, 0.01, i - 20),
            new THREE.Vector3(30, 0.01, i - 20)
          ]} color={0xd2d9e6} lineWidth={1} />
        ))}
      </group>

      {/* Rooms */}
      {FLOORS.map((floor, fIndex) => (
        <group key={floor.name} position={[0, fIndex * 4, 0]} visible={fIndex === currentFloor || currentFloor === -1}>
          {floor.rooms.map((room) => (
            <Room3D
              key={room.id}
              room={room}
              floorIndex={fIndex}
              isSelected={highlightedRoom?.id === room.id}
              onClick={() => { onRoomSelect(room); setHighlightedRoom(room); }}
            />
          ))}
        </group>
      ))}

      {/* Staircase indicators */}
      {[0, 1, 2].map((f) => (
        <mesh
          key={`stair-${f}`}
          position={[0, f * 4 + 2, 15]}
          onClick={() => setHighlightedRoom({ id: `stair-${f}`, name: `Staircase to ${FLOORS[f + 1]?.name}` })}
        >
          <boxGeometry args={[4, 3, 8]} />
          <meshStandardMaterial color={0x22c55e} transparent opacity={0.8} />
        </mesh>
      ))}
      {[1, 2, 3].map((f) => (
        <mesh
          key={`stair-down-${f}`}
          position={[0, f * 4 + 2, -15]}
          onClick={() => setHighlightedRoom({ id: `stair-down-${f}`, name: `Staircase to ${FLOORS[f - 1]?.name}` })}
        >
          <boxGeometry args={[4, 3, 8]} />
          <meshStandardMaterial color={0xf59e0b} transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Room3D({ room, floorIndex, isSelected, onClick }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  const height = room.type === "lab" ? 3.5 : room.type === "public" ? 4 : 3;
  const color = new THREE.Color(room.color);

  return (
    <mesh
      ref={meshRef}
      position={[room.pos[0], height / 2 + floorIndex * 4, room.pos[1]]}
      scale={[room.size[0], height, room.size[1]]}
      onClick={onClick}
      onPointerOver={() => { setHighlightedRoom(room); }}
      onPointerOut={() => { setHighlightedRoom(null); }}
      castShadow
      receiveShadow
    >
      <boxGeometry />
      <meshStandardMaterial
        color={isSelected ? 0xef4444 : room.color}
        roughness={0.6}
        metalness={0.1}
        transparent
        opacity={isSelected ? 1 : hovered ? 0.9 : 1}
      />
      <Html
        transform
        position={[0, height / 2 + 0.5, 0]}
        style={{ pointerEvents: "none" }}
      >
        <div style={{
          background: "rgba(0,0,0,0.7)",
          color: "white",
          padding: "2px 6px",
          borderRadius: "4px",
          fontSize: "12px",
          whiteSpace: "nowrap",
          fontFamily: "system-ui, sans-serif"
        }}>
          {room.name}
        </div>
      </Html>
    </mesh>
  );
}

function SearchPanel({ query, onChange, results, onSelect }) {
  return (
    <Html
      transform
      position={[0, 8, -22]}
      rotation={[-Math.PI / 6, 0, 0]}
      style={{ pointerEvents: "auto" }}
    >
      <div style={{
        background: "rgba(30, 30, 40, 0.95)",
        backdropFilter: "blur(10px)",
        border: "1px solid #3a3f49",
        borderRadius: "16px",
        padding: "16px",
        minWidth: "280px",
        maxWidth: "360px",
        color: "white",
        fontFamily: "system-ui, sans-serif",
        boxShadow: "0 8px 32px rgba(0,0,0,0.3)"
      }}>
        <input
          type="search"
          placeholder="Search inside building..."
          value={query}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "100%",
            padding: "12px 16px",
            borderRadius: "24px",
            border: "1px solid #4a4f5a",
            background: "#2a2d33",
            color: "white",
            fontSize: "15px",
            outline: "none",
            boxSizing: "border-box"
          }}
        />
        {results.length > 0 && (
          <div style={{
            marginTop: "8px",
            background: "#2a2d33",
            border: "1px solid #4a4f5a",
            borderRadius: "12px",
            overflow: "hidden",
            maxHeight: "200px",
            overflowY: "auto"
          }}>
            {results.map((r) => (
              <button
                key={r.id}
                onClick={() => onSelect(r)}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  padding: "10px 14px",
                  border: "none",
                  borderBottom: "1px solid #3a3f49",
                  background: "none",
                  color: "white",
                  fontSize: "14px",
                  textAlign: "left",
                  cursor: "pointer"
                }}
              >
                <div style={{ fontWeight: 500 }}>{r.name}</div>
                <small style={{ color: "#a3aab8" }}>{r.floor} floor</small>
              </button>
            ))}
          </div>
        )}
      </div>
    </Html>
  );
}

function FloorChips({ currentFloor, onChange, roofOn, toggleRoof, flat, toggleFlat, zoomIn, zoomOut }) {
  return (
    <Html
      transform
      position={[-30, 8, 0]}
      rotation={[0, Math.PI / 2, 0]}
      style={{ pointerEvents: "auto" }}
    >
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        background: "rgba(35, 38, 44, 0.9)",
        backdropFilter: "blur(10px)",
        border: "1px solid #3a3f49",
        borderRadius: "12px",
        padding: "8px",
        minWidth: "80px"
      }}>
        {["All", "G", "1", "2", "3"].map((label, i) => (
          <button
            key={label}
            onClick={() => onChange(i - 1)}
            style={{
              display: "block",
              width: "100%",
              padding: "10px 16px",
              borderRadius: "8px",
              border: "1px solid #4a4f5a",
              background: i - 1 === -1 ? "#4A8CFF" : "#2a2d33",
              color: "white",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
              textAlign: "center"
            }}
          >
            {label}
          </button>
        ))}
        <button
          onClick={toggleRoof}
          aria-pressed={roofOn}
          style={{
            display: "block",
            width: "100%",
            padding: "10px 16px",
            borderRadius: "8px",
            border: "1px solid #4a4f5a",
            background: roofOn ? "#2a2d33" : "#4a4f5a",
            color: roofOn ? "white" : "#888",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
            textAlign: "center",
            marginTop: "4px"
          }}
        >
          Roof
        </button>
        <button
          onClick={toggleFlat}
          style={{
            display: "block",
            width: "100%",
            padding: "10px 16px",
            borderRadius: "8px",
            border: "1px solid #4a4f5a",
            background: "#2a2d33",
            color: "white",
            fontSize: "14px",
            fontWeight: 600,
            cursor: "pointer",
            textAlign: "center",
            marginTop: "4px"
          }}
        >
          {flat ? "3D" : "2D"}
        </button>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px" }}>
          <button onClick={zoomIn} aria-label="Zoom in" style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #4a4f5a", background: "#2a2d33", color: "white", fontSize: "18px", fontWeight: 600, cursor: "pointer" }}>+</button>
          <button onClick={zoomOut} aria-label="Zoom out" style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #4a4f5a", background: "#2a2d33", color: "white", fontSize: "18px", fontWeight: 600, cursor: "pointer" }}>−</button>
        </div>
      </div>
    </Html>
  );
}

function Legend() {
  const types = [
    { key: "cls", label: "Classroom", color: "#3b82f6" },
    { key: "lab", label: "Lab", color: "#14b8a6" },
    { key: "dep", label: "Department", color: "#a855f7" },
    { key: "adm", label: "Office", color: "#f59e0b" },
    { key: "pub", label: "Public Space", color: "#3b82f6" },
    { key: "fac", label: "Facility", color: "#64748b" },
  ];

  return (
    <Html
      transform
      position={[0, 2, 25]}
      rotation={[-Math.PI / 4, 0, 0]}
      style={{ pointerEvents: "none" }}
    >
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "8px 16px",
        justifyContent: "center",
        padding: "12px 20px",
        background: "rgba(35, 38, 44, 0.9)",
        backdropFilter: "blur(10px)",
        border: "1px solid #3a3f49",
        borderRadius: "12px",
        fontFamily: "system-ui, sans-serif"
      }}>
        {types.map((t) => (
          <span key={t.key} style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "12px",
            color: "#a3aab8"
          }}>
            <i style={{
              display: "inline-block",
              width: "10px",
              height: "10px",
              borderRadius: "3px",
              background: t.color
            }}></i>
            {t.label}
          </span>
        ))}
      </div>
    </Html>
  );
}

function InfoCard({ room, onClose, onDirections, onHere, mode, onStart, onEnd }) {
  if (!room) return null;

  return (
    <Html
      transform
      position={[0, 6, -22]}
      rotation={[-Math.PI / 6, 0, 0]}
      style={{ pointerEvents: "auto" }}
    >
      <div style={{
        background: "rgba(35, 38, 44, 0.98)",
        backdropFilter: "blur(10px)",
        border: "1px solid #3a3f49",
        borderRadius: "14px",
        padding: "20px",
        minWidth: "280px",
        maxWidth: "360px",
        color: "white",
        fontFamily: "system-ui, sans-serif",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)"
      }}>
        <h3 style={{ margin: "0 0 4px", fontSize: "17px" }}>{room.name}</h3>
        <div style={{ color: "#a3aab8", fontSize: "14px", marginBottom: "12px" }}>
          {room.floor} floor · {room.type}
        </div>
        {mode === "preview" && (
          <div style={{ marginBottom: "16px" }}>
            <button onClick={onStart} style={{
              background: "#1f5fd1", color: "white", border: "none",
              borderRadius: "20px", padding: "10px 16px", fontSize: "14px",
              fontWeight: 600, cursor: "pointer", marginRight: "8px"
            }}>Start</button>
            <button onClick={onClose} style={{
              background: "transparent", color: "#6ca0ff", border: "1px solid #6ca0ff",
              borderRadius: "20px", padding: "10px 16px", fontSize: "14px",
              fontWeight: 600, cursor: "pointer"
            }}>Cancel</button>
          </div>
        )}
        {mode === "nav" && (
          <button onClick={onEnd} style={{
            background: "transparent", color: "#6ca0ff", border: "1px solid #6ca0ff",
            borderRadius: "20px", padding: "10px 16px", fontSize: "14px",
            fontWeight: 600, cursor: "pointer", width: "100%"
          }}>End navigation</button>
        )}
        {mode === "idle" && (
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={onDirections} style={{
              background: "#1f5fd1", color: "white", border: "none",
              borderRadius: "20px", padding: "10px 16px", fontSize: "14px",
              fontWeight: 600, cursor: "pointer", flex: 1
            }}>Directions</button>
            <button onClick={onHere} style={{
              background: "transparent", color: "#6ca0ff", border: "1px solid #6ca0ff",
              borderRadius: "20px", padding: "10px 16px", fontSize: "14px",
              fontWeight: 600, cursor: "pointer", flex: 1
            }}>I am here</button>
          </div>
        )}
      </div>
    </Html>
  );
}

function Compass({ rotation }) {
  return (
    <Html
      transform
      position={[28, 4, -28]}
      style={{ pointerEvents: "none" }}
    >
      <div style={{
        width: "60px", height: "60px",
        background: "rgba(20, 22, 26, 0.8)",
        border: "1px solid #4a4f5a",
        borderRadius: "50%",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        fontFamily: "system-ui, sans-serif"
      }}>
        <div style={{
          transform: `rotate(${rotation}rad)`,
          width: 0, height: 0,
          borderLeft: "11px solid transparent",
          borderRight: "11px solid transparent",
          borderBottom: "22px solid #ef4444"
        }} />
        <div style={{ fontSize: "10px", fontWeight: 700, color: "white", marginTop: "4px" }}>N</div>
      </div>
    </Html>
  );
}

export default function Campus3DMap() {
  const [currentFloor, setCurrentFloor] = useState(-1); // -1 = all floors
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [highlightedRoom, setHighlightedRoom] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [mode, setMode] = useState("idle"); // idle, preview, nav
  const [roofOn, setRoofOn] = useState(true);
  const [flat, setFlat] = useState(false);
  const [zoom, setZoom] = useState(1);

  const floors = FLOORS;
  const allRooms = floors.flatMap(f => f.rooms.map(r => ({ ...r, floor: f.name })));

  useEffect(() => {
    const v = query.trim().toLowerCase();
    if (!v) { setResults([]); return }
    const m = allRooms.filter(r => (r.name + " " + r.id).toLowerCase().includes(v)).slice(0, 7);
    setResults(m);
  }, [query]);

  const choose = (r) => {
    setSelectedRoom(r);
    setHighlightedRoom(r);
    setResults([]);
    setQuery("");
  };

  const handleDirections = () => {
    setMode("preview");
  };

  const handleStart = () => {
    setMode("nav");
  };

  const handleEnd = () => {
    setMode("idle");
    setSelectedRoom(null);
  };

  const handleHere = () => {
    setSelectedRoom(null);
    setMode("idle");
  };

  return (
    <AppLayout title="Campus 3D Map" subtitle="Interactive 3D building navigation">
      <div className="campus-3d-page" style={{ width: "100%", height: "100vh", display: "flex", flexDirection: "column" }}>
        <Suspense fallback={<div style={{ padding: 20, textAlign: "center" }}>Loading 3D map...</div>}>
          <Canvas
            camera={{ position: [0, 50, 60], fov: 45 }}
            style={{ flex: 1, width: "100%", height: "100%" }}
            shadows
            onCreated={({ gl }) => { gl.setClearColor(0x14161A); }}
          >
            <ambientLight intensity={0.6} />
            <directionalLight position={[50, 100, 50]} intensity={1.2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-near={1} shadow-camera-far={200} shadow-camera-left={-60} shadow-camera-right={60} shadow-camera-top={60} shadow-camera-bottom={-60} />
            <directionalLight position={[-50, 50, -50]} intensity={0.4} />

            <Building3D
              currentFloor={currentFloor}
              onRoomSelect={choose}
              highlightedRoom={highlightedRoom}
              setHighlightedRoom={setHighlightedRoom}
            />

            <FloorChips
              currentFloor={currentFloor}
              onChange={setCurrentFloor}
              roofOn={roofOn}
              toggleRoof={() => setRoofOn(!roofOn)}
              flat={flat}
              toggleFlat={() => setFlat(!flat)}
              zoomIn={() => setZoom(z => Math.min(3, z * 1.25))}
              zoomOut={() => setZoom(z => Math.max(0.5, z / 1.25))}
            />

            <SearchPanel
              query={query}
              onChange={setQuery}
              results={results}
              onSelect={choose}
            />

            <Legend />

            <Compass rotation={0} />

            <InfoCard
              room={selectedRoom}
              onClose={() => { setSelectedRoom(null); setMode("idle"); }}
              onDirections={handleDirections}
              onHere={handleHere}
              mode={mode}
              onStart={handleStart}
              onEnd={handleEnd}
            />
          </Canvas>
        </Suspense>
      </div>
    </AppLayout>
  );
}

const FN = ["Ground", "First", "Second", "Third"];
const CATC = { cls: [59, 130, 246], lab: [20, 184, 166], dep: [168, 85, 247], adm: [245, 158, 11], pub: [236, 72, 153], fac: [100, 116, 139] };
const CATN = { cls: "Classroom", lab: "Lab", dep: "Department / HOD", adm: "Office / admin", pub: "Public space", fac: "Facility" };