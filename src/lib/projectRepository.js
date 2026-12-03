import { supabase, supabaseConfigError } from "./supabaseClient";

export const PROJECT_IMAGE_BUCKET = "project-images";

const STORAGE_PATH_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\/[^/]+$/i;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const IMAGE_EXTENSIONS = {
  "image/avif": "avif",
  "image/gif": "gif",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const PROJECT_COLUMNS =
  "id,title,discipline,description,image_url,additional_image_urls,live_url,repo_url,technologies,features,sort_order,published,created_at,updated_at";

function getClient() {
  if (!supabase) {
    throw new Error(supabaseConfigError);
  }
  return supabase;
}

function throwIfError(error) {
  if (error) {
    throw new Error(error.message || "Supabase project operation failed.");
  }
}

export function isSupabaseStoragePath(value) {
  return typeof value === "string" && STORAGE_PATH_PATTERN.test(value);
}

export function getSupabaseImagePaths(project) {
  return [project.imageUrl, ...(project.imageUrls ?? [])].filter(
    isSupabaseStoragePath
  );
}

export function mapProjectRow(row) {
  return {
    id: row.id,
    legacyId: row.legacy_id,
    title: row.title,
    discipline: row.discipline,
    description: row.description,
    imageUrl: row.image_url ?? "",
    imageUrls: Array.isArray(row.additional_image_urls)
      ? row.additional_image_urls
      : [],
    liveUrl: row.live_url ?? "",
    repoUrl: row.repo_url ?? "",
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    features: Array.isArray(row.features) ? row.features : [],
    order: row.sort_order ?? 1,
    published: Boolean(row.published),
    ownerId: row.legacy_owner_id ?? row.owner_id ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    legacyData: row.legacy_data ?? {},
  };
}

function mapProjectToRow(project) {
  const row = {
    title: project.title,
    discipline: project.discipline,
    description: project.description,
    image_url: project.imageUrl ?? "",
    additional_image_urls: project.imageUrls ?? [],
    live_url: project.liveUrl ?? "",
    repo_url: project.repoUrl ?? "",
    technologies: project.technologies ?? [],
    features: project.features ?? [],
    sort_order: project.order,
    published: Boolean(project.published),
  };
  if (project.ownerId) {
    row.owner_id = project.ownerId;
  }
  return row;
}

export async function listPublishedProjects() {
  const { data, error } = await getClient()
    .from("projects")
    .select(PROJECT_COLUMNS)
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  throwIfError(error);
  return data.map(mapProjectRow);
}

export async function listAdminProjects() {
  const { data, error } = await getClient()
    .from("projects")
    .select(PROJECT_COLUMNS)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  throwIfError(error);
  return data.map(mapProjectRow);
}

export async function insertProject(id, project, ownerId) {
  const { data, error } = await getClient()
    .from("projects")
    .insert({ id, ...mapProjectToRow({ ...project, ownerId }) })
    .select(PROJECT_COLUMNS)
    .single();

  throwIfError(error);
  return mapProjectRow(data);
}

export async function updateProject(id, project) {
  const { data, error } = await getClient()
    .from("projects")
    .update(mapProjectToRow(project))
    .eq("id", id)
    .select(PROJECT_COLUMNS)
    .single();

  throwIfError(error);
  return mapProjectRow(data);
}

export async function setProjectPublished(id, published) {
  const { error } = await getClient()
    .from("projects")
    .update({ published })
    .eq("id", id);

  throwIfError(error);
}

export async function deleteProjectRecord(id) {
  const { error } = await getClient().from("projects").delete().eq("id", id);
  throwIfError(error);
}

export async function uploadProjectImage(projectId, file) {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Choose a JPEG, PNG, GIF, WebP, or AVIF image.");
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("Each image must be 10 MB or smaller.");
  }

  const safeExtension = IMAGE_EXTENSIONS[file.type];
  const path = `${projectId}/${crypto.randomUUID()}.${safeExtension}`;
  const { error } = await getClient()
    .storage.from(PROJECT_IMAGE_BUCKET)
    .upload(path, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  throwIfError(error);
  return path;
}

export async function downloadProjectImage(path) {
  const { data, error } = await getClient()
    .storage.from(PROJECT_IMAGE_BUCKET)
    .download(path);
  throwIfError(error);
  return data;
}

export async function removeProjectImages(paths) {
  const uniquePaths = [...new Set(paths.filter(isSupabaseStoragePath))];
  if (uniquePaths.length === 0) {
    return;
  }

  const { error } = await getClient()
    .storage.from(PROJECT_IMAGE_BUCKET)
    .remove(uniquePaths);
  throwIfError(error);
}
