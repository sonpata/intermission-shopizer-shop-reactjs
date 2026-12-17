import axios from 'axios';
import { getLocalData } from './helper'

const BASE_URL = window._env_.APP_BASE_URL + window._env_.APP_API_VERSION;

// Dedicated client instead of mutating the global axios defaults.
const http = axios.create({ baseURL: BASE_URL });

export default class WebService {

    static async post(action, params) {
        const response = await http.post(action, params)
        return response.data
    }
    static async put(action, params) {
        const response = await http.put(action, params)
        return response.data
    }
    static async get(action) {
        const response = await http.get(action)
        return response.data
    }
    static async delete(action) {
        const response = await http.delete(action)
        return response.data
    }
    static async patch(action, params) {
        const response = await http.patch(action, params)
        return response.data
    }

}

// Attach the bearer token of the logged-in customer (if any) to every request.
http.interceptors.request.use((config) => {
    const token = getLocalData("token");
    if (token) {
        config.headers.set('Authorization', 'Bearer ' + token);
    }
    return config;
});
