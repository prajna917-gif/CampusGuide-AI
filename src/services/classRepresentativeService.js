import { supabase } from "../supabase";

export async function getClassGroups() {
  const { data, error } = await supabase
    .from("class_groups")
    .select("*")
    .order("year")
    .order("branch")
    .order("section")
    .order("semester");
  if (error) throw error;
  return data || [];
}

export async function getStudents() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, email, usn, year, branch, section, semester, department")
    .eq("role", "student")
    .order("name");
  if (error) throw error;
  return data || [];
}

export async function assignClassRepresentative(groupId, studentId) {
  const { data, error } = await supabase
    .from("class_groups")
    .update({ cr_id: studentId || null })
    .eq("id", groupId)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function updateClassStatus(groupId, classStatus) {
  const { data, error } = await supabase
    .from("class_groups")
    .update({ class_status: classStatus })
    .eq("id", groupId)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function getMyClassGroup(profile) {
  if (!profile || profile.role !== "student") return null;
  const { data, error } = await supabase
    .from("class_groups")
    .select("*")
    .eq("year", Number(String(profile.year || "").replace(/\D/g, "")))
    .eq("branch", String(profile.branch || "").trim().toUpperCase())
    .eq("section", String(profile.section || "").trim().toUpperCase())
    .eq("semester", Number(String(profile.semester || "").replace(/\D/g, "")))
    .maybeSingle();
  if (error) throw error;
  return data;
}
