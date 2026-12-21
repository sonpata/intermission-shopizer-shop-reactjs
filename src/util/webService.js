import axios from 'axios';
import { getLocalData } from './helper'

const BASE_URL = window._env_.APP_BASE_URL + window._env_.APP_API_VERSION;

// Dedicated instance: global axios.defaults / interceptors are not touched.
// Absolute URLs are never used as-is, so the Authorization header added below can only reach
// the configured API host (defence in depth, SR-12).
const http = axios.create({ baseURL: BASE_URL, allowAbsoluteUrls: false })

// Unauthenticated instance for endpoints outside the API prefix on the same backend origin
// (e.g. /actuator/health/ping). It has no token interceptor.
const rootHttp = axios.create({ baseURL: window._env_.APP_BASE_URL, allowAbsoluteUrls: false })

export { http, rootHttp }

export default class WebService {


    static async post(action, params) {
        let response = await http.post(action, params)
        return response.data
    }
    static async put(action, params) {
        let response = await http.put(action, params)
        return response.data
    }
    // GET relative to the backend origin (APP_BASE_URL), without the API version prefix, no token
    static async getRoot(action) {
        let response = await rootHttp.get(action)
        return response.data
    }
    static async get(action) {
        let response = await http.get(action)
        return response.data
    }
    static async delete(action) {
        let response = await http.delete(action)
        return response.data
    }
    static async patch(action, params) {
        let response = await http.patch(action, params)
        return response.data
    }


}

http.interceptors.request.use(async (config) => {
    // Do something before request is sent
    config.baseURL = BASE_URL;
    const token = await getLocalData("token");
    if (token) {
        // axios 1.x: headers is an AxiosHeaders instance (no .common)
        config.headers.set('Authorization', 'Bearer ' + token);
    }
    return config;
}, (error) => {
    // Do something with request error
    return Promise.reject(error);
});


http.interceptors.response.use((response) => {
    // Any status code that lie within the range of 2xx cause this function to trigger
    // Do something with response data

    return response;
}, (error) => {

    // // Any status codes that falls outside the range of 2xx cause this function to trigger
    // // Do something with response error

    // error.response is undefined on network errors (no HTTP response at all)
    const status = error.response?.status;

    if (status === 401 || status === 404) {

        return Promise.reject(error);
    }
    else {
        return Promise.reject(error);
    }
});
