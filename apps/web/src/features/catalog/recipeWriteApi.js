
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function csrfToken() {
  const entry = document.cookie.split("; ").find((item) => item.startsWith("csrf="));
  return entry ? entry.slice("csrf=".length) : "";
}

async function call(path, { method = "GET", body, form, signal } = {}) {
  const headers = {};
  if (method !== "GET") headers["X-CSRF-Token"] = csrfToken();
  let payload;
  if (form) {
    payload = form;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  let response;
  try {
    response = await globalThis.fetch(path, {
      method,
      headers,
      body: payload,
      credentials: "same-origin",
      signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    const failure = new Error("Chưa thể kết nối máy chủ. Vui lòng thử lại.");
    failure.status = 0;
    throw failure;
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const failure = new Error(
      response.status >= 500
        ? "Máy chủ đang bận. Bạn thử lại sau nhé."
        : data?.message || "Yêu cầu chưa thành công. Vui lòng thử lại.",
    );
    failure.status = response.status;
    failure.code = data?.code;
    throw failure;
  }
  return data;
}

export const isAbort = (error) => error?.name === "AbortError";

export function listMyRecipes({ status, page = 1, limit = 6, signal }) {
  const query = new globalThis.URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) query.set("moderationStatus", status);
  return call(`/api/me/recipes?${query}`, { signal });
}

export const getMyRecipe = (id, signal) =>
  call(`/api/me/recipes/${encodeURIComponent(id)}`, { signal });

export const listCategories = (signal) => call("/api/categories", { signal });

export const createRecipe = (payload) => call("/api/recipes", { method: "POST", body: payload });

export const updateRecipe = (id, payload) =>
  call(`/api/recipes/${encodeURIComponent(id)}`, { method: "PUT", body: payload });

export const deleteRecipe = (id) =>
  call(`/api/recipes/${encodeURIComponent(id)}`, { method: "DELETE" });

export const submitRecipe = (id) =>
  call(`/api/recipes/${encodeURIComponent(id)}/submit`, { method: "POST" });

export function checkImageFile(file) {
  if (!file) return "Chưa chọn tệp ảnh.";
  if (!IMAGE_TYPES.includes(file.type)) return "Chỉ hỗ trợ ảnh JPEG, PNG, WEBP hoặc GIF.";
  if (file.size > MAX_IMAGE_BYTES) return "Ảnh vượt quá dung lượng tối đa 5MB.";
  return "";
}

export async function uploadImage(file, signal) {
  const problem = checkImageFile(file);
  if (problem) throw new Error(problem);
  const form = new globalThis.FormData();
  form.append("image", file);
  const result = await call("/api/uploads", { method: "POST", form, signal });
  const url = result?.url || result?.image;
  if (typeof url !== "string" || !url) throw new Error("Máy chủ chưa trả về đường dẫn ảnh hợp lệ.");
  return url;
}
