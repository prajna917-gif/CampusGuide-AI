import { useEffect, useRef, useState } from "react";
import { resolveQRLocation } from "../utils/qrLocationResolver";
import { decodeProfileQR } from "../utils/profileQr";
import { recordScan } from "../services/scanLogService";

export default function QRScannerPage({ onClose, onScanned }) {
  const [cameraError, setCameraError] = useState("");
  const [scanError, setScanError] = useState("");
  const [detected, setDetected] = useState(null); // { locationId, label, floorLabel }
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const mountedRef = useRef(true);
  const handledRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    handledRef.current = false;
    startScanner();
    return () => {
      mountedRef.current = false;
      stopScanner();
    };
  }, []);

  async function startScanner() {
    setCameraError("");
    setScanError("");
    try {
      const zxing = await import("@zxing/browser");
      const BrowserQRCodeReader = zxing.BrowserQRCodeReader || zxing.default?.BrowserQRCodeReader;
      if (!mountedRef.current || !videoRef.current) return;
      const reader = new BrowserQRCodeReader();
      const controls = await reader.decodeFromConstraints(
        { video: { facingMode: "environment" } },
        videoRef.current,
        async (result) => {
          if (!result || handledRef.current || !mountedRef.current) return;
          handledRef.current = true;
          await handleQRResult(result.getText());
        },
      );
      if (!mountedRef.current) {
        controls?.stop?.();
        return;
      }
      controlsRef.current = controls;
    } catch (err) {
      console.error("Camera error:", err);
      if (mountedRef.current) {
        setCameraError("Camera permission denied or unavailable. Upload a QR code image below.");
      }
    }
  }

  function stopScanner() {
    if (controlsRef.current) {
      try {
        controlsRef.current.stop();
      } catch {
        // ignore stop errors
      }
      controlsRef.current = null;
    }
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
      setScanError("Could not read a valid QR code from that image. Please try again.");
      handledRef.current = false;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  async function handleQRResult(text) {
    try {
      const decodedProfile = decodeProfileQR(text);
      if (decodedProfile) {
        stopScanner();
        const roleLabel = (decodedProfile.role || "student").toUpperCase();
        const idNum = decodedProfile.usn || decodedProfile.employee_id || decodedProfile.email || "";
        const payload = {
          kind: "profile",
          rawText: text,
          label: decodedProfile.name || "Campus Member",
          locationId: idNum,
          floorLabel: `${roleLabel} ID`,
          profile: decodedProfile,
        };
        setDetected(payload);
        setTimeout(() => {
          if (mountedRef.current) {
            onScanned?.(payload);
          }
        }, 650);
        return;
      }

      const resolved = await resolveQRLocation(text);
      if (!resolved) {
        setScanError(`Unrecognized QR code: "${text}". Please scan a classroom or ID QR code.`);
        handledRef.current = false;
        return;
      }
      stopScanner();
      setDetected(resolved);
      recordScan({
        nodeId: resolved.locationId,
        nodeLabel: resolved.label,
      }).catch(() => {});

      setTimeout(() => {
        if (mountedRef.current) {
          onScanned?.(resolved);
        }
      }, 650);
    } catch {
      setScanError("Invalid QR code format.");
      handledRef.current = false;
    }
  }

  return (
    <div className="cg-qr-overlay" onClick={onClose}>
      <div className="cg-qr-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cg-qr-header">
          <h3>Scan Classroom QR Code</h3>
          <button type="button" className="cg-qr-close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="cg-qr-body">
          {detected ? (
            <div className="cg-qr-detected">
              <div className="cg-qr-detected-badge">✓ QR Code Detected</div>
              <h4>{detected.label}</h4>
              <p>
                Room QR ID: <strong>{detected.locationId}</strong> · {detected.floorLabel}
              </p>
              <small>Redirecting to Find Classroom with your starting location…</small>
            </div>
          ) : (
            <>
              {cameraError ? (
                <div className="cg-qr-error">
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
                  <p className="cg-qr-hint">Point camera at the room&apos;s QR sticker to set your starting location</p>
                </>
              )}

              {scanError && <div className="cg-qr-scan-err">{scanError}</div>}

              <div className="cg-qr-upload-wrap">
                <label className="cg-btn cg-btn-primary" style={{ width: "100%" }}>
                  Upload QR Code Image
                  <input type="file" accept="image/*" onChange={handleFileUpload} hidden />
                </label>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
