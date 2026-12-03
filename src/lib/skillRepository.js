import { supabase, supabaseConfigError } from "./supabaseClient";

function requireSupabase() {
  if (!supabase) {
    throw new Error(supabaseConfigError || "Supabase is not configured.");
  }
  return supabase;
}

function throwOnError(error) {
  if (error) {
    throw new Error(error.message || "The skills request failed.");
  }
}

export async function listSkillGroups() {
  const client = requireSupabase();
  const { data: groupRows, error: groupError } = await client
    .from("skill_groups")
    .select("id, category, title, description, sort_order")
    .order("sort_order", { ascending: true })
    .order("title", { ascending: true });
  throwOnError(groupError);

  const { data: skillRows, error: skillError } = await client
    .from("skills")
    .select("id, group_id, name, sort_order")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  throwOnError(skillError);

  const skillsByGroup = new Map();
  for (const skill of skillRows || []) {
    const items = skillsByGroup.get(skill.group_id) || [];
    items.push({
      id: skill.id,
      name: skill.name,
      sortOrder: skill.sort_order,
    });
    skillsByGroup.set(skill.group_id, items);
  }

  return (groupRows || []).map((group) => ({
    id: group.id,
    category: group.category,
    title: group.title,
    summary: group.description,
    sortOrder: group.sort_order,
    items: skillsByGroup.get(group.id) || [],
  }));
}

export async function createSkillGroup(group) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("skill_groups")
    .insert({
      category: group.category,
      title: group.title,
      description: group.summary,
      sort_order: group.sortOrder,
    })
    .select("id")
    .single();
  throwOnError(error);
  if (!data) {
    throw new Error("The skill group was not created.");
  }
}

export async function updateSkillGroup(id, group) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("skill_groups")
    .update({
      category: group.category,
      title: group.title,
      description: group.summary,
      sort_order: group.sortOrder,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  throwOnError(error);
  if (!data) {
    throw new Error("The skill group was not updated.");
  }
}

export async function deleteSkillGroup(id) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("skill_groups")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  throwOnError(error);
  if (!data) {
    throw new Error("The skill group was not deleted.");
  }
}

export async function createSkill(groupId, name, sortOrder) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("skills")
    .insert({
      group_id: groupId,
      name,
      sort_order: sortOrder,
    })
    .select("id")
    .single();
  throwOnError(error);
  if (!data) {
    throw new Error("The technology was not created.");
  }
}

export async function updateSkill(id, name) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("skills")
    .update({ name })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  throwOnError(error);
  if (!data) {
    throw new Error("The technology was not updated.");
  }
}

export async function deleteSkill(id) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("skills")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  throwOnError(error);
  if (!data) {
    throw new Error("The technology was not deleted.");
  }
}
