import { supabase } from "../supabase";

export async function getRoomRequests() {
  const { data, error } = await supabase
    .from("room_requests")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createRoomRequest(req) {
  const { data, error } = await supabase
    .from("room_requests")
    .insert(req)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateRoomRequestStatus(id, status) {
  const { data, error } = await supabase
    .from("room_requests")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getMyRoomRequests() {
  const { data, error } = await supabase
    .from("room_requests")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}
