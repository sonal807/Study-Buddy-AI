
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim();

export const apiUrl = (path) => {
  if (!API_BASE_URL) {
    throw new Error(
      "Backend URL is not configured. Please set VITE_API_BASE_URL."
    );
  }

  const baseUrl = API_BASE_URL.replace(/\/+$/, "");
  const endpoint = String(path).replace(/^\/+/, "");

  return `${baseUrl}/${endpoint}`;
};
