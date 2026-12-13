import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import {
  CATC,
  CATN,
  FN,
  ROOMS,
  TCAT,
  createCampus3DController,
  findRoomByParam,
} from "../services/campus3dModel";

const LEGEND_KEYS = ["cls", "lab", "dep", "adm", "pub", "fac"];
const FLOOR_BUTTONS = [
  { label: "All", value: -1, aria: "Whole building" },
  { label: "G", value: 0, aria: "Ground floor" },
  { label: "1", value: 1, aria: "First floor" },
  { label: "2", value: 2, aria: "Second floor" },
  { label: "3", value: 3, aria: "Third floor" },
];

export default function Campus3DMap() {
  const [searchParams] = useSearchParams();
  const canvasRef = useRef(null);
  const controllerRef = useRef(null);
  const searchWrapRef = useRef(null);

  const [currentFloor, setCurrentFloor] = useState(-1);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [dotInfo, setDotInfo] = useState({ x: 59.75, y: 34, f: 0, name: "Entrance" });
  const [roofOn, setRoofOn] = useState(true);
  const [flat, setFlat] = useState(false);

  const [query, setQuery] = useState("");
  const [resultsOpen, setResultsOpen] = useState(false);

  const searchResults = useMemo(() => {
    const v = query.trim().toLowerCase();
    if (!v) return [];
    return ROOMS.filter((r) => (r.n + " " + r.s).toLowerCase().includes(v)).slice(0, 7);
  }, [query]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctrl = createCampus3DController(canvas, {
      onFloorChange: (f) => setCurrentFloor(f),
      onSelectRoom: (r) => {
        setSelectedRoom(r);
        setQuery(r ? r.n : "");
        setResultsOpen(false);
      },
      onDotChange: (d) => setDotInfo(d),
    });
    controllerRef.current = ctrl;

    return () => {
      ctrl.destroy();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const ctrl = controllerRef.current;
    if (!ctrl) return;

    const fromParam = searchParams.get("from");
    const destParam = searchParams.get("dest");
    const floorParam = searchParams.get("floor");

    if (fromParam) {
      const fromRoom = findRoomByParam(fromParam);
      if (fromRoom) ctrl.setFloor(fromRoom.f);
    }

    if (destParam) {
      const destRoom = findRoomByParam(destParam);
      if (destRoom) {
        ctrl.chooseRoom(destRoom);
      }
    } else if (floorParam !== null) {
      const f = Number(floorParam);
      if (Number.isInteger(f) && f >= -1 && f <= 3) {
        ctrl.setFloor(f);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setResultsOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setResultsOpen(false);
    };
    document.addEventListener("pointerdown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleFloorClick = (floorVal) => {
    controllerRef.current?.setFloor(floorVal);
  };

  const handleSelectResult = (room) => {
    controllerRef.current?.chooseRoom(room);
    setResultsOpen(false);
  };

  const handleToggleFlat = () => {
    const next = !flat;
    setFlat(next);
    controllerRef.current?.setFlat(next);
  };

  const handleToggleRoof = () => {
    const next = !roofOn;
    setRoofOn(next);
    controllerRef.current?.setRoof(next);
  };

  return (
    <AppLayout title="Campus View" subtitle="Find a classroom or place on campus">
      <div className="cg-3d-app">
        <div className="cg-3d-map">
          <canvas ref={canvasRef} className="cg-3d-canvas" />

          <div className="cg-3d-top" ref={searchWrapRef}>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setResultsOpen(true);
              }}
              onFocus={() => {
                if (query.trim()) setResultsOpen(true);
              }}
              placeholder="Search inside building"
              aria-label="Search inside building"
              autoComplete="off"
            />
            {resultsOpen && query.trim() && (
              <div className="cg-3d-res">
                {searchResults.length === 0 ? (
                  <button type="button" disabled>
                    No match found
                  </button>
                ) : (
                  searchResults.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleSelectResult(r)}
                    >
                      <span>{r.n}</span>
                      <br />
                      <small>{FN[r.f]} floor</small>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="cg-3d-side">
            {FLOOR_BUTTONS.map((btn) => (
              <button
                key={btn.label}
                type="button"
                aria-label={btn.aria}
                className={currentFloor === btn.value ? "on" : ""}
                onClick={() => handleFloorClick(btn.value)}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="cg-3d-zm">
            {currentFloor < 0 && (
              <button
                type="button"
                className={`cg-3d-rf ${roofOn ? "" : "off"}`}
                aria-label="Show or hide roof"
                aria-pressed={roofOn}
                onClick={handleToggleRoof}
              >
                Roof
              </button>
            )}
            <button
              type="button"
              aria-label="Toggle 2D and 3D"
              onClick={handleToggleFlat}
            >
              {flat ? "3D" : "2D"}
            </button>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => controllerRef.current?.zoomIn()}
            >
              +
            </button>
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => controllerRef.current?.zoomOut()}
            >
              −
            </button>
          </div>
        </div>

        <div className="cg-3d-card">
          {!selectedRoom ? (
            <>
              <b>{dotInfo.name}</b>
              <div className="cg-3d-meta">
                Your location · {FN[dotInfo.f]} floor. Search or tap a place to view it.
              </div>
            </>
          ) : (
            <>
              <b>{selectedRoom.n}</b>
              <div className="cg-3d-meta">
                {FN[selectedRoom.f]} floor · {CATN[TCAT[selectedRoom.t]]}
              </div>
            </>
          )}
        </div>

        <div className="cg-3d-lg">
          {LEGEND_KEYS.map((key) => (
            <span key={key}>
              <i style={{ background: `rgb(${CATC[key].join(",")})` }} />
              {CATN[key]}
            </span>
          ))}
        </div>

        <p className="cg-3d-hint">
          Pick a floor on the left, or tap a place in the building view. Drag to rotate and tilt,
          pinch or scroll to zoom, tap the compass to reset.
        </p>
      </div>
    </AppLayout>
  );
}
