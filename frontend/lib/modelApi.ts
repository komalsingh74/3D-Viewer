import api from "./api";

export const uploadModel = async (file: File) => {
  const formData = new FormData();
  formData.append("model", file);

  const response = await api.post("/models/upload", formData);

  return response.data.data;
};