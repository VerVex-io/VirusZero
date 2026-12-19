import axios from "axios";
export const api = axios.create({ baseURL: "/api" });
export const message = (e) =>
  e.response?.data?.error || e.message || "Échec de la requête.";
export function download(data, name, type) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
