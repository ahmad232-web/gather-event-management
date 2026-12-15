import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    const message =
      typeof error.response?.data?.error === "string"
        ? error.response.data.error
        : error.response
          ? `Request failed (${error.response.status}).`
          : error.message;
    const requestError = new Error(message);
    requestError.status = error.response?.status;
    return Promise.reject(requestError);
  },
);

export default apiClient;
