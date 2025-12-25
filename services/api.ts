// services/api.ts
// services/api.ts
export const API_BASE_URL = "http://172.36.2.118:8082";


export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`);

  if (!response.ok) {
    throw new Error(`Erreur API ${response.status}`);
  }

  return response.json();
}
