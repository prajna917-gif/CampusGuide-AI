const PROFILE_QR_FIELDS = [
  "id",
  "name",
  "role",
  "email",
  "usn",
  "employee_id",
  "department",
  "branch",
  "year",
  "section",
  "semester",
  "classroom",
  "cgpa",
  "credits",
  "designation",
  "cabin",
  "office_hours",
  "intercom",
  "blood_group",
  "emergency_contact",
  "valid_thru",
];

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64url) {
  const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
  const bin = atob(b64 + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Picks non-empty profile fields (never avatar_url) so the QR stays compact and fast to scan.
 */
export function buildProfileQrData(profile) {
  const out = {};
  if (!profile) return out;
  for (const key of PROFILE_QR_FIELDS) {
    const val = profile[key];
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      out[key] = String(val).trim();
    }
  }
  return out;
}

export function encodeProfileQrUrl(profile, baseUrl = window.location.origin) {
  const payload = buildProfileQrData(profile);
  const encoded = toBase64Url(JSON.stringify(payload));
  return `${baseUrl}/profile?scan=${encodeURIComponent(encoded)}`;
}

/**
 * Decodes a scanned QR string (URL `/profile?scan=...`, base64url, or JSON)
 * into a complete profile object, or returns null if it's not a profile QR.
 */
export function decodeProfileQR(rawText) {
  const text = String(rawText ?? "").trim();
  if (!text) return null;

  try {
    let encoded = "";
    if (/^https?:\/\//i.test(text) || text.includes("/profile")) {
      const url = new URL(text, window.location.origin);
      encoded = url.searchParams.get("scan") || "";
    } else if (text.startsWith("{")) {
      const parsed = JSON.parse(text);
      if (parsed && (parsed.name || parsed.usn || parsed.employee_id || parsed.email)) {
        return parsed;
      }
      return null;
    } else if (/^[A-Za-z0-9_-]{20,}$/.test(text)) {
      encoded = text;
    }

    if (!encoded) return null;
    const jsonStr = fromBase64Url(decodeURIComponent(encoded));
    const parsed = JSON.parse(jsonStr);
    if (parsed && (parsed.name || parsed.usn || parsed.employee_id || parsed.email)) {
      return parsed;
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Generates a real scannable PNG QR code encoding the user's complete profile URL.
 */
export async function generateProfileQRDataUrl(profile, baseUrl = window.location.origin) {
  const url = encodeProfileQrUrl(profile, baseUrl);
  try {
    const mod = await import("qrcode");
    const QRCode = typeof mod?.toDataURL === "function" ? mod : mod?.default;
    if (!QRCode || typeof QRCode.toDataURL !== "function") {
      throw new Error("QRCode library unavailable");
    }
    const dataUrl = await QRCode.toDataURL(url, {
      margin: 2,
      width: 280,
      errorCorrectionLevel: "M",
      color: { dark: "#0f172a", light: "#ffffff" },
    });
    return { dataUrl, url };
  } catch (err) {
    console.error("Profile QR generation failed:", err);
    return null;
  }
}
