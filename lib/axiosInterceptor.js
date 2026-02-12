"use client";
import axiosClient from "@/lib/axiosClient";


export const api = async (url, method = "POST", options = {}) => {
  const config = {
    url,
    method,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    data: options.data || {},
    timeout: options.timeout || 60000,
  };

  const resp = await axiosClient(config);
  return resp.data;
};
