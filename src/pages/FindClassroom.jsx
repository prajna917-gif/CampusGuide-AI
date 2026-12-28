import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import {
  CATC,
  CATN,
  FN,
  ROOMS,
  TCAT,
  buildRouteDetails,
  createCampus3DController,
} from "../services/campus3dModel";
import { getMergedNavRooms, resolveQRLocation } from "../utils/qrLocationResolver";

const ENTRANCE_ROOM = ROOMS.find((r) => r.id === "f0-entrance") || ROOMS[0];

const CATEGORY_CHIPS = [
  { id: "all", label: "All" },
  { id: "cls", label: "Classrooms" },
  { id: "lab", label: "Labs" },
  { id: "dep", label: "HOD / Dept" },
  { id: "adm", label: "Offices" },
  { id: "pub", label: "Public" },
  { id: "fac", label: "Facilities" },
];

const QUERY_CATEGORY_MAP = {
  classrooms: { cat: "cls", text: "" },
  labs: { cat: "lab", text: "" },
  hod: { cat: "dep", text: "hod" },
  departments: { cat: "dep", text: "" },
  staff: { cat: "adm", text: "faculty" },
  admin: { cat: "adm", text: "" },
  stairs: { cat: "fac", text: "stair" },
  washrooms: { cat: "fac", text: "wash" },
  library: { cat: "pub", text: "library" },
  seminar: { cat: "pub", text: "seminar" },
  faculty: { cat: "adm", text: "faculty" },
  canteen: { cat: "all", text: "" },
};

const FLOOR_BUTTONS = [
  { label: "All", value: -1, aria: "Whole building" },
  { label: "G", value: 0, aria: "Ground floor" },
  { label: "1", value: 1, aria: "First floor" },
  { label: "2", value: 2, aria: "Second floor" },
  { label: "3", value: 3, aria: "Third floor" },
];

const LEGEND_KEYS = ["cls", "lab", "dep", "adm", "pub", "fac"];

export default function FindClassroom() {
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1); // 1 = search/select, 2 = 3D route view

  const [navRooms, setNavRooms] = useState(ROOMS);
  const [fromId, setFromId] = useState(ENTRANCE_ROOM.id);
  const [toId, setToId] = useState("");
  const [searchText, setSearchText] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [formError, setFormError] = useState("");
  const [scannedRoomInfo, setScannedRoomInfo] = useState(null); // { label, qrId, floorLabel }

  // QR Scanner state
  const [showScanner, setShowScanner] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [scanError, setScanError] = useState("");
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const scannerActiveRef = useRef(false);

  // 3D Map route view state (Step 2)
  const canvasRef = useRef(null);
  const controllerRef = useRef(null);
  const [currentFloor, setCurrentFloor] = useState(-1);
  const [roofOn, setRoofOn] = useState(true);
  const [flat, setFlat] = useState(false);
  const [navMode, setNavMode] = useState("preview"); // preview | nav | done
  const [navBanner, setNavBanner] = useState(null);

  const fromRoom = useMemo(
    () => navRooms.find((r) => r.id === fromId) || ENTRANCE_ROOM,
    [navRooms, fromId],
  );
  const toRoom = useMemo(
    () => navRooms.find((r) => r.id === toId) || null,
    [navRooms, toId],
  );

  const routeDetails = useMemo(() => {
    if (!toRoom) return null;
    return buildRouteDetails(fromRoom, toRoom);
  }, [fromRoom, toRoom]);

  // Load merged rooms (3D building + admin Manage Classrooms)
  useEffect(() => {
    let cancelled = false;
    getMergedNavRooms()
      .then((list) => {
        if (!cancelled && Array.isArray(list) && list.length > 0) {
          setNavRooms(list);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      stopQRScanner();
    };
  }, []);

  // Sync URL params (?from=, ?dest=, ?q=, ?room=, ?scanned=)
  useEffect(() => {
    let cancelled = false;

    async function applyParams() {
      const fromParam = searchParams.get("from");
      const destParam = searchParams.get("dest");
      const qParam = searchParams.get("q");
      const roomParam = searchParams.get("room");

      let resolvedFrom = ENTRANCE_ROOM;
      if (fromParam) {
        const resolved = await resolveQRLocation(fromParam);
        if (cancelled) return;
        if (resolved?.room) {
          resolvedFrom = resolved.room;
          setFromId(resolved.room.id);
          setScannedRoomInfo({
            label: roomParam || resolved.label,
            qrId: resolved.locationId,
            floorLabel: resolved.floorLabel,
          });
          setStep(1);
        } else {
          // Even if not in static list, show what QR code was scanned
          const fallbackLabel = roomParam || `Room ${fromParam.replace(/^r_/i, "")}`;
          setScannedRoomInfo({
            label: fallbackLabel,
            qrId: fromParam,
            floorLabel: "Campus",
          });
        }
      } else {
        setScannedRoomInfo(null);
      }

      if (destParam) {
        const resolvedDest = await resolveQRLocation(destParam);
        if (cancelled) return;
        if (resolvedDest?.room) {
          setToId(resolvedDest.room.id);
          setSearchText(resolvedDest.room.n);
          if (resolvedDest.room.id !== resolvedFrom.id) {
            setStep(2);
            setFormError("");
          }
        } else {
          const cleaned = destParam.replace(/^r_/i, "").replace(/[_-]+/g, " ");
          setSearchText(cleaned);
          setStep(1);
        }
      } else if (qParam) {
        const mapped = QUERY_CATEGORY_MAP[qParam.toLowerCase()];
        if (mapped) {
          setActiveCategory(mapped.cat);
          setSearchText(mapped.text);
        } else {
          setSearchText(qParam);
        }
        setStep(1);
      }
    }

    applyParams();
    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  // Initialize / update 3D canvas when on Step 2
  useEffect(() => {
    if (step !== 2 || !toRoom) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctrl = createCampus3DController(canvas, {
      onFloorChange: (f) => setCurrentFloor(f),
      onModeChange: (m) => setNavMode(m),
      onNavChange: (info) => setNavBanner(info),
    });
    controllerRef.current = ctrl;
    ctrl.showRoute(fromRoom, toRoom, false);
    setRoofOn(true);
    setFlat(false);

    return () => {
      ctrl.destroy();
      controllerRef.current = null;
    };
  }, [step, fromRoom, toRoom]);

  const filteredRooms = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return navRooms.filter((r) => {
      if (activeCategory !== "all" && TCAT[r.t] !== activeCategory) return false;
      if (!q) return true;
      const floorName = FN[r.f].toLowerCase();
      return (
        r.n.toLowerCase().includes(q) ||
        r.s.toLowerCase().includes(q) ||
        floorName.includes(q) ||
        (CATN[TCAT[r.t]] || "").toLowerCase().includes(q)
      );
    });
  }, [navRooms, searchText, activeCategory]);

  function handleNavigateToRoom(room) {
    setFormError("");
    if (!room) return;
    if (room.id === fromId) {
      setFormError("Source and destination cannot be the same room.");
      return;
    }
    setToId(room.id);
    setStep(2);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    if (!toRoom) {
      setFormError("Please select a destination classroom or location.");
      return;
    }
    if (fromRoom.id === toRoom.id) {
      setFormError("Source and destination cannot be the same.");
      return;
    }
    setStep(2);
  }

  function handleSwap() {
    if (!toRoom) return;
    const prevFrom = fromId;
    setFromId(toRoom.id);
    setToId(prevFrom);
    setScannedRoomInfo(null);
    setFormError("");
  }

  async function startQRScanner() {
    setCameraError("");
    setScanError("");
    setShowScanner(true);
    scannerActiveRef.current = true;
    try {
      const zxing = await import("@zxing/browser");
      const BrowserQRCodeReader = zxing.BrowserQRCodeReader || zxing.default?.BrowserQRCodeReader;
      if (!scannerActiveRef.current || !videoRef.current) return;
      const reader = new BrowserQRCodeReader();
      const controls = await reader.decodeFromConstraints(
        { video: { facingMode: "environment" } },
        videoRef.current,
        async (result) => {
          if (!result || !scannerActiveRef.current) return;
          scannerActiveRef.current = false;
          await handleQRResult(result.getText());
        },
      );
      if (!scannerActiveRef.current) {
        controls?.stop?.();
        return;
      }
      controlsRef.current = controls;
    } catch (err) {
      console.error("Camera error:", err);
      setCameraError("Camera permission denied or unavailable. Upload a QR image below.");
    }
  }

  function stopQRScanner() {
    scannerActiveRef.current = false;
    if (controlsRef.current) {
      try {
        controlsRef.current.stop();
      } catch {
        // ignore
      }
      controlsRef.current = null;
    }
    setShowScanner(false);
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setScanError("");
    const objectUrl = URL.createObjectURL(file);
    try {
      const zxing = await import("@zxing/browser");
      const BrowserQRCodeReader = zxing.BrowserQRCodeReader || zxing.default?.BrowserQRCodeReader;
      const reader = new BrowserQRCodeReader();
      const result = await reader.decodeFromImageUrl(objectUrl);
      await handleQRResult(result.getText());
    } catch (err) {
      console.error("QR decode error:", err);
      setScanError("Could not read QR code from image. Try again.");
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  async function handleQRResult(text) {
    try {
      const resolved = await resolveQRLocation(text);
      if (resolved?.room) {
        setFromId(resolved.room.id);
        setScannedRoomInfo({
          label: resolved.label,
          qrId: resolved.locationId,
          floorLabel: resolved.floorLabel,
        });
        setFormError("");
        stopQRScanner();
      } else {
        setScanError(`Unknown location: "${text}". Please scan a valid classroom QR code.`);
        scannerActiveRef.current = true;
      }
    } catch {
      setScanError("Invalid QR code format.");
      scannerActiveRef.current = true;
    }
  }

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

  const handleStartWalk = () => {
    controllerRef.current?.startNavigation();
  };

  const handleResetWalk = () => {
    if (!toRoom) return;
    controllerRef.current?.showRoute(fromRoom, toRoom, false);
  };

  return (
    <AppLayout title="Find Classroom" subtitle="3D building route & turn-by-turn directions">
      <div className="cg-fc-page">
        {scannedRoomInfo && (
          <div className="cg-fc-qr-banner" role="status">
            <div className="cg-fc-qr-banner-icon">📷</div>
            <div className="cg-fc-qr-banner-body">
              <strong>
                QR Code Scanned: {scannedRoomInfo.label} ({scannedRoomInfo.qrId})
              </strong>
              <span>
                {scannedRoomInfo.floorLabel} · Set as your starting (&ldquo;From&rdquo;) location.
                {step === 1 ? " Choose your destination below." : ""}
              </span>
            </div>
            <button
              type="button"
              className="cg-fc-qr-banner-clear"
              onClick={() => setScannedRoomInfo(null)}
              aria-label="Dismiss scanned QR notice"
            >
              ✕
            </button>
          </div>
        )}

        {step === 1 && (
          <>
            <form className="cg-fc-card" onSubmit={handleSubmit}>
              <div className="cg-fc-route-inputs">
                <div className="cg-fc-field">
                  <label htmlFor="fc-source">From (Current Location)</label>
                  <div className="cg-fc-source-row">
                    <select
                      id="fc-source"
                      className="cg-fc-select"
                      value={fromId}
                      onChange={(e) => {
                        setFromId(e.target.value);
                        setScannedRoomInfo(null);
                        setFormError("");
                      }}
                    >
                      {navRooms.map((room) => (
                        <option key={room.id} value={room.id}>
                          {room.n} ({FN[room.f]} floor)
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="cg-fc-qr-btn"
                      onClick={startQRScanner}
                      title="Scan QR code to set current location"
                    >
                      Scan QR
                    </button>
                  </div>
                  {scannedRoomInfo && (
                    <span className="cg-fc-scanned-tag">
                      Starting from scanned QR: {scannedRoomInfo.label} ({scannedRoomInfo.qrId})
                    </span>
                  )}
                </div>

                <div className="cg-fc-swap-row">
                  <button
                    type="button"
                    className="cg-fc-swap-btn"
                    onClick={handleSwap}
                    disabled={!toRoom}
                    aria-label="Swap source and destination"
                    title="Swap source and destination"
                  >
                    ⇅ Swap
                  </button>
                </div>

                <div className="cg-fc-field">
                  <label htmlFor="fc-dest">To (Destination)</label>
                  <select
                    id="fc-dest"
                    className="cg-fc-select"
                    value={toId}
                    onChange={(e) => {
                      setToId(e.target.value);
                      setFormError("");
                    }}
                  >
                    <option value="">Choose classroom, lab, or office…</option>
                    {navRooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.n} ({FN[room.f]} floor)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {formError && <div className="cg-fc-error">{formError}</div>}

              <button type="submit" className="cg-fc-submit" disabled={!toRoom}>
                Show 3D Route &amp; Directions
              </button>
            </form>

            {/* Quick Search & Directory */}
            <div className="cg-fc-card">
              <div className="cg-fc-dir-head">
                <h3>Browse Rooms &amp; Facilities</h3>
                <span>{filteredRooms.length} places</span>
              </div>

              <input
                type="search"
                className="cg-fc-search"
                placeholder="Search 204, 301, 405, CSE Lab, Library, Auditorium, HOD…"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />

              <div className="cg-fc-chips">
                {CATEGORY_CHIPS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`cg-fc-chip ${activeCategory === c.id ? "active" : ""}`}
                    onClick={() => setActiveCategory(c.id)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              {filteredRooms.length === 0 ? (
                <div className="cg-fc-empty">No matching rooms found.</div>
              ) : (
                <div className="cg-fc-room-grid">
                  {filteredRooms.map((room) => {
                    const cat = TCAT[room.t];
                    const dotColor = `rgb(${CATC[cat].join(",")})`;
                    const isSelected = room.id === toId;
                    return (
                      <button
                        key={room.id}
                        type="button"
                        className={`cg-fc-room-item ${isSelected ? "selected" : ""}`}
                        onClick={() => handleNavigateToRoom(room)}
                      >
                        <div className="cg-fc-room-top">
                          <span className="cg-fc-room-dot" style={{ background: dotColor }} />
                          <strong>{room.n}</strong>
                        </div>
                        <div className="cg-fc-room-meta">
                          <span>{FN[room.f]} floor · {CATN[cat]}</span>
                          <span className="cg-fc-go">Navigate ›</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {step === 2 && toRoom && routeDetails && (
          <div className="cg-fc-result">
            <div className="cg-fc-result-bar">
              <button
                type="button"
                className="cg-fc-back-btn"
                onClick={() => setStep(1)}
              >
                ← Back
              </button>
              <div className="cg-fc-route-summary">
                <strong>{fromRoom.n}</strong>
                <span>→</span>
                <strong>{toRoom.n}</strong>
              </div>
            </div>

            <div className="cg-fc-metrics">
              <div className="cg-fc-metric">
                <span>Distance</span>
                <strong>~{routeDetails.meters} m</strong>
              </div>
              <div className="cg-fc-metric">
                <span>Walk time</span>
                <strong>~{Math.max(1, Math.round(routeDetails.timeSec / 60))} min</strong>
              </div>
              <div className="cg-fc-metric">
                <span>Floors</span>
                <strong>
                  {routeDetails.floorChanges > 0
                    ? `${FN[fromRoom.f]} → ${FN[toRoom.f]}`
                    : `${FN[toRoom.f]} only`}
                </strong>
              </div>
            </div>

            {/* Exact Campus Building 3D Map View */}
            <div className="cg-3d-map">
              <canvas ref={canvasRef} className="cg-3d-canvas" />

              {navBanner && (
                <div className="cg-3d-ban" role="status">
                  <div className="cg-3d-ban-body">
                    <span>{navBanner.text}</span>
                    {!navBanner.done && <small>{navBanner.metersLeft} m left</small>}
                  </div>
                  {navBanner.done && (
                    <button
                      type="button"
                      className="cg-3d-ban-close"
                      aria-label="Dismiss arrival banner"
                      onClick={() => controllerRef.current?.dismissBanner()}
                    >
                      ✕
                    </button>
                  )}
                </div>
              )}

              <div className="cg-3d-side">
                {FLOOR_BUTTONS.map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    aria-label={btn.aria}
                    className={currentFloor === btn.value ? "on" : ""}
                    onClick={() => controllerRef.current?.setFloor(btn.value)}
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

            <div className="cg-fc-walk-actions">
              {navMode !== "nav" ? (
                <button type="button" className="cg-3d-btn" onClick={handleStartWalk}>
                  {navMode === "done" ? "Replay Walk" : "Start Guided Walk"}
                </button>
              ) : (
                <button type="button" className="cg-3d-btn ghost" onClick={handleResetWalk}>
                  Reset Route
                </button>
              )}
              <button
                type="button"
                className="cg-3d-btn ghost"
                onClick={() => controllerRef.current?.setFloor(-1)}
              >
                Whole Building
              </button>
            </div>

            <div className="cg-3d-lg">
              {LEGEND_KEYS.map((key) => (
                <span key={key}>
                  <i style={{ background: `rgb(${CATC[key].join(",")})` }} />
                  {CATN[key]}
                </span>
              ))}
            </div>

            <div className="cg-fc-card">
              <h3 className="cg-fc-dir-title">Turn-by-Turn Directions</h3>
              <div className="cg-fc-steps">
                {routeDetails.steps.map((s, idx) => (
                  <div
                    key={idx}
                    className={`cg-fc-step ${s.isFloorChange ? "floor-change" : ""}`}
                  >
                    <span className="cg-fc-step-num">{idx + 1}</span>
                    <div className="cg-fc-step-body">
                      <strong>{s.text}</strong>
                      <small>
                        {s.isFloorChange
                          ? `Stairs: ${FN[s.fromFloor]} → ${FN[s.toFloor]} floor`
                          : `${FN[s.toFloor]} floor${s.distanceMeters ? ` · ${s.distanceMeters} m` : ""}`}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* QR Scanner Modal */}
        {showScanner && (
          <div className="scanner-overlay" onClick={stopQRScanner}>
            <div className="scanner-modal" onClick={(e) => e.stopPropagation()}>
              <div className="scanner-header">
                <h3>Scan Location QR Code</h3>
                <button type="button" className="modal-close-btn" onClick={stopQRScanner}>
                  ✕
                </button>
              </div>
              <div className="scanner-body">
                {cameraError ? (
                  <div className="scanner-error">
                    <p>{cameraError}</p>
                  </div>
                ) : (
                  <>
                    <div className="cg-qr-scanner-wrapper">
                      <video ref={videoRef} className="cg-qr-video" playsInline muted />
                      <div className="cg-qr-viewfinder">
                        <div className="cg-qr-corner cg-qr-corner-tl"></div>
                        <div className="cg-qr-corner cg-qr-corner-tr"></div>
                        <div className="cg-qr-corner cg-qr-corner-bl"></div>
                        <div className="cg-qr-corner cg-qr-corner-br"></div>
                      </div>
                    </div>
                    <p style={{ textAlign: "center", fontSize: "0.8rem", color: "#64748b", marginTop: "8px" }}>
                      Point camera at a location QR code
                    </p>
                  </>
                )}
                {scanError && <div className="cg-qr-scan-err" style={{ marginTop: "10px" }}>{scanError}</div>}
                <div style={{ marginTop: "12px", textAlign: "center" }}>
                  <label className="btn btn-primary" style={{ width: "100%", display: "inline-block", textAlign: "center", cursor: "pointer" }}>
                    Upload QR Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      hidden
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
