import { reactive, ref, computed } from "vue";
const base = import.meta.env.BASE_URL;
const keys = ["site", "people", "publications", "news", "plog"];
const storageKey = "ailab:" + base;
export const db = reactive({ messages: [] }),
  mode = ref("static");
const token = ref("");
export const loggedIn = computed(() => !!token.value);
export function asset(path = "") {
  if (!path) return "";
  if (
    /^(https?:\/\/|data:image\/(png|jpeg|gif|webp);base64,|blob:)/i.test(path)
  )
    return path;
  return base + path.replace(/^\/+/, "");
}
export function logout() {
  token.value = "";
  db.messages = [];
  try {
    sessionStorage.removeItem(storageKey);
  } catch {}
}
async function api(path, method = "GET", body) {
  const headers = {};
  if (token.value && (method !== "GET" || path === "messages"))
    headers.Authorization = "Bearer " + token.value;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  const response = await fetch(base + "api/v1/" + path, {
    method,
    body,
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(path === "health" ? 3000 : 20000),
  });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401) logout();
    throw Error(result.error || "Request failed");
  }
  return result;
}
async function readDefault(key) {
  const response = await fetch(base + "data/" + key + ".json", { cache: "no-store" });
  if (!response.ok) throw Error("无法加载默认数据：" + key);
  return response.json();
}
export async function resetDraft() {
  if (mode.value !== "static") throw Error("仅静态模式可恢复默认数据");
  const defaults = await Promise.all(keys.map(readDefault));
  localStorage.removeItem(storageKey);
  keys.forEach((key, i) => (db[key] = defaults[i]));
}
export async function init() {
  try {
    const h = await api("health");
    if (["express-file", "cloudflare-d1"].includes(h.mode)) mode.value = h.mode;
  } catch {}
  if (mode.value !== "static") {
    try {
      const rows = await Promise.all(keys.map((k) => api(k)));
      keys.forEach((k, i) => (db[k] = rows[i]));
    } catch {
      mode.value = "static";
    }
  }
  if (mode.value === "static") {
    let drafts = {};
    try {
      drafts = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
    } catch {}
    await Promise.all(keys.map(async (k) => {
      db[k] = drafts[k] ?? await readDefault(k);
    }));
  }
  try {
    token.value =
      JSON.parse(sessionStorage.getItem(storageKey) || "{}")[mode.value] || "";
  } catch {}
}
export async function login(password) {
  if (mode.value === "static") {
    if (password !== "admin123") throw Error("密码错误");
    token.value = "demo";
  } else token.value = (await api("auth/login", "POST", { password })).token;
  try {
    sessionStorage.setItem(
      storageKey,
      JSON.stringify({ [mode.value]: token.value }),
    );
  } catch {}
}
function commit(changes) {
  if (mode.value === "static") {
    const draft = Object.fromEntries(keys.map((k) => [k, changes[k] ?? db[k]]));
    try {
      localStorage.setItem(storageKey, JSON.stringify(draft));
    } catch {
      throw Error("浏览器存储不可用或空间不足，请压缩图片或使用本地后端。");
    }
  }
  Object.assign(db, changes);
}
export async function save(key, row, isNew = false) {
  const site = key === "site";
  if (mode.value !== "static")
    row = await api(
      key + (site || isNew ? "" : "/" + row.id),
      isNew && !site ? "POST" : "PUT",
      key === "messages" ? { read: row.read } : row,
    );
  commit({
    [key]: site
      ? row
      : isNew
        ? [...db[key], row]
        : db[key].map((x) => (x.id === row.id ? row : x)),
  });
}
export async function remove(key, id) {
  if (mode.value !== "static") await api(key + "/" + id, "DELETE");
  commit({ [key]: db[key].filter((x) => x.id !== id) });
}
export async function restore(data) {
  const s = data.site;
  if (
    !s?.logo ||
    !s.name ||
    !Array.isArray(s.slides) ||
    !s.slides.length ||
    !Array.isArray(s.directions) ||
    s.directions.length !== 3 ||
    s.directions.some((d) => !Array.isArray(d.items))
  )
    throw Error("站点配置不完整");
  for (const k of keys.slice(1)) {
    const list = data[k];
    if (
      !Array.isArray(list) ||
      list.some(
        (r) =>
          !r.id ||
          !(k === "people" ? r.name && r.status : r.title) ||
          (k === "publications" && !Array.isArray(r.authors)),
      ) ||
      new Set(list.map((r) => r.id)).size !== list.length
    )
      throw Error(k + " 数据无效");
  }
  const clean = Object.fromEntries(keys.map((k) => [k, data[k]]));
  if (mode.value !== "static") await api("backup", "PUT", clean);
  commit(clean);
}
export async function upload(file) {
  if (mode.value === "static") {
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type))
      throw Error("仅支持 PNG、JPEG、WebP 或 GIF 图片");
    if (file.size > 1.5 * 1024 * 1024) throw Error("图片不能超过 1.5 MB");
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  const body = new FormData();
  body.append("file", file);
  return (await api("upload", "POST", body)).url;
}
export async function refreshMessages() {
  db.messages = mode.value === "static" ? [] : await api("messages");
}
export const sendMessage = (form) => api("messages", "POST", form);
