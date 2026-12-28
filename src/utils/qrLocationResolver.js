import { FN, ROOMS, findRoomByParam } from "../services/campus3dModel";
import { getClassrooms } from "../services/classroomService";
import { getCampusMapGraph } from "../services/navigationGraph";

const TYPE_TO_CODE = {
  classroom: "c",
  lab: "l",
  office: "o",
  "seminar hall": "m",
  "staff room": "o",
  department: "d",
  hod: "h",
};

/**
 * Normalize a room number into the canonical QR location ID used by Admin.
 * Example: "204" -> "r_204", "Lab 2" -> "r_Lab 2"
 */
export function makeRoomQrId(roomNumber) {
  const raw = String(roomNumber ?? "").trim();
  if (!raw) return "";
  return /^r_/i.test(raw) ? raw : `r_${raw}`;
}

/**
 * Extract raw location identifier from scanned QR text (full URL or plain ID).
 */
export function extractLocationFromQR(text) {
  const raw = String(text ?? "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw) || raw.includes("?")) {
    try {
      const url = new URL(raw, window.location.origin);
      const fromParam =
        url.searchParams.get("from") ||
        url.searchParams.get("dest") ||
        url.searchParams.get("loc") ||
        url.searchParams.get("room") ||
        "";
      if (fromParam) return fromParam.trim();
    } catch {
      // Fall through to raw string if URL parsing fails
    }
  }
  return raw;
}

/**
 * Map a 1-based classroom floor (0/1/2/3) to 3D building floor index (0..3).
 */
function clamp3dFloor(floorVal) {
  const n = Number(floorVal);
  if (!Number.isFinite(n)) return 1;
  return Math.max(0, Math.min(3, Math.round(n)));
}

/**
 * Merge static 3D building rooms with admin-managed classrooms so every
 * classroom in Manage Classrooms can be resolved and routed in Find Classroom.
 */
export async function getMergedNavRooms() {
  let adminRooms = [];
  try {
    adminRooms = await getClassrooms();
  } catch {
    adminRooms = [];
  }

  const merged = [...ROOMS];
  const seenKeys = new Set(
    ROOMS.flatMap((r) => [r.s.toLowerCase(), r.n.toLowerCase(), r.id.toLowerCase()]),
  );

  adminRooms.forEach((cr, idx) => {
    const num = String(cr.room_number ?? "").trim();
    if (!num) return;
    const qrId = makeRoomQrId(num);
    const label = /^\d+$/.test(num) ? `Room ${num}` : num;
    const lowerNum = num.toLowerCase();
    const lowerLabel = label.toLowerCase();
    const existing = findRoomByParam(num) || findRoomByParam(qrId);
    if (existing) {
      // Attach qrId alias metadata without duplicating
      if (!existing.qrId) existing.qrId = qrId;
      return;
    }
    if (seenKeys.has(lowerNum) || seenKeys.has(lowerLabel)) return;
    seenKeys.add(lowerNum);
    seenKeys.add(lowerLabel);

    const floor3d = clamp3dFloor(cr.floor);
    const code = TYPE_TO_CODE[String(cr.type || "").toLowerCase()] || "c";
    // Distribute virtual coordinates evenly along the floor corridor so 3D route lines look natural
    const xSlot = 18 + ((idx * 17) % 84);
    const ySlot = idx % 2 === 0 ? 11 : 34;

    merged.push({
      id: qrId,
      qrId,
      f: floor3d,
      x0: xSlot - 4,
      x1: xSlot + 4,
      y0: ySlot - 4,
      y1: ySlot + 4,
      s: num,
      n: label,
      t: code,
      cx: xSlot,
      cy: ySlot,
      back: ySlot < 20,
      isAdminClassroom: true,
      building: cr.building || "Main Block",
      roomType: cr.type || "Classroom",
    });
  });

  return merged;
}

/**
 * Resolve scanned QR text (URL or ID) against 3D rooms, admin classrooms,
 * and the navigation graph. Returns null if unrecognized.
 */
export async function resolveQRLocation(text) {
  const locationId = extractLocationFromQR(text);
  if (!locationId) return null;

  const cleaned = locationId
    .replace(/^r_/i, "")
    .replace(/[_-]+/g, " ")
    .trim();

  // 1. Check merged rooms (3D building + admin classrooms)
  const mergedRooms = await getMergedNavRooms();
  const lowerLoc = locationId.toLowerCase();
  const lowerClean = cleaned.toLowerCase();

  const roomMatch =
    mergedRooms.find(
      (r) =>
        r.id.toLowerCase() === lowerLoc ||
        (r.qrId && r.qrId.toLowerCase() === lowerLoc) ||
        r.s.toLowerCase() === lowerClean ||
        r.n.toLowerCase() === lowerClean,
    ) ||
    mergedRooms.find(
      (r) =>
        r.n.toLowerCase().includes(lowerClean) ||
        r.s.toLowerCase().includes(lowerClean),
    );

  if (roomMatch) {
    const canonicalId = roomMatch.qrId || (/^\d+$/.test(roomMatch.s) ? `r_${roomMatch.s}` : roomMatch.id);
    return {
      locationId: canonicalId,
      roomId: roomMatch.id,
      label: roomMatch.n,
      shortName: roomMatch.s,
      floor: roomMatch.f,
      floorLabel: `${FN[roomMatch.f]} floor`,
      room: roomMatch,
    };
  }

  // 2. Fallback to navigation graph nodes (e.g., f1_stairs, f2_elevator, f1_entrance)
  try {
    const graph = await getCampusMapGraph();
    if (graph?.nodes?.has(locationId)) {
      const node = graph.nodes.get(locationId);
      const mapped = findRoomByParam(node.label) || findRoomByParam(node.id);
      const floorIdx = clamp3dFloor(node.floor);
      return {
        locationId: node.id,
        roomId: mapped ? mapped.id : node.id,
        label: node.label,
        shortName: node.label,
        floor: floorIdx,
        floorLabel: `${FN[floorIdx]} floor`,
        room: mapped || null,
      };
    }
  } catch {
    // Ignore graph load errors
  }

  return null;
}
