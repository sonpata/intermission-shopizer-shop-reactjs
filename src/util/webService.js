import axios from 'axios';
import { getLocalData } from './helper'

const http = axios.create({
    baseURL: window._env_.APP_BASE_URL + window._env_.APP_API_VERSION
});

http.interceptors.request.use(config => {
    const token = getLocalData("token");
    if (token) {
        config.headers.Authorization = 'Bearer ' + token;
    }
    return config;
});

export default class WebService {


    static async post(action, params) {
        let response = await http.post(action, params)
        return response.data
    }
    static async put(action, params) {
        let response = await http.put(action, params)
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
