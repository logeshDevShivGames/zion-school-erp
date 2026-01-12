"use client";

import axios from "axios";
import { encryptData, decryptData } from "./encryptionUtils";
import { store } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";
import { resetState } from "@/redux/slice";
import toast from "react-hot-toast";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.example.com";
console.log("process", process.env.NEXT_PUBLIC_API_URL);
// const isProduction = process.env.NODE_ENV === "production";
const isProduction = false;
const tokenFromRedux = store.getState().common?.token;

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});
apiClient.interceptors.request.use(
  (config) => {
    const token = store.getState().common?.token;
    // const token = store.getState().common.token
    if (token) {
      config.headers.token = `${token}`;
    }

    if (config.data && isProduction) {
      config.data = encryptData(config.data);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    if (response.data && isProduction) {
      response.data = decryptData(response.data);
    }
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      console.warn("Unauthorized - maybe redirect to login.");
      toast.error("Unauthorized. Please Login again")
      store.dispatch(resetState());
    }
    return Promise.reject(error);
  }
);

export const get = (url, config = {}) => apiClient.get(url, config);
export const post = (url, data = {}, config = {}) =>
  apiClient.post(url, data, config);
export const put = (url, data = {}, config = {}) =>
  apiClient.put(url, data, config);
export const del = (url, config = {}) => apiClient.delete(url, config);
