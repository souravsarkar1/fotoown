import axios from "axios";
import { store } from "../store/store";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;



const token = store.getState().auth.token;

export const axiosInstance = axios.create({
    baseURL: BASE_URL || "https://openapi.fotoowl.ai/open/event",
});