import axios from "axios";

export const bodasApi = axios.create({
  baseURL: import.meta.env.VITE_BODAS_API_URL,
});
