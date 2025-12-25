// services/laureats.api.ts
import { API_BASE_URL } from "./api";

type Params = {
  nom?: string;
  prenom?: string;
  filiere?: string;
  promotion?: string;
  organisme?: string;
  genre?: string;
  secteur?: string;
  province?: string;
  page?: number;
  size?: number;
};

function buildQuery(params: Record<string, any>) {
  const q = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (typeof value === "string" && value.trim() === "") return;
    q.append(key, String(value));
  });

  return q.toString();
}

export async function getValidatedLaureats(params: Params) {
  const safeParams = {
    ...params,
    page: params.page ?? 0,
    size: params.size ?? 10,
  };

  const query = buildQuery(safeParams);

  const url =
    `${API_BASE_URL}/api/laureats/validated/filter/multi-paginated?` + query;

  const res = await fetch(url, { method: "GET" });
  const text = await res.text();

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} - ${text}`);
  }

  return text ? JSON.parse(text) : { content: [], totalPages: 1 };
}
export async function getLaureatById(id: string | number) {
  const url = `${API_BASE_URL}/api/laureats/${id}`;
  const res = await fetch(url);
  const text = await res.text().catch(() => "");
  if (!res.ok) throw new Error(`HTTP ${res.status} - ${text}`);
  return text ? JSON.parse(text) : null;
}
export async function getValidatedMapPoints() {
  const url = `${API_BASE_URL}/api/laureats/validated/map-points`;
  const res = await fetch(url);
  const text = await res.text().catch(() => "");
  if (!res.ok) throw new Error(`HTTP ${res.status} - ${text}`);
  return text ? JSON.parse(text) : [];
}
