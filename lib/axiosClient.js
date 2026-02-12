"use client";
import axios from "axios";

const axiosClient = axios.create();

axiosClient.interceptors.request.use(
  (config) => {
    document.body.style.pointerEvents = "none";
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => {
    document.body.style.pointerEvents = "auto";
    return response;
  },
  (error) => {
    document.body.style.pointerEvents = "auto";
    return Promise.reject(error);
  }
);

export default axiosClient;
