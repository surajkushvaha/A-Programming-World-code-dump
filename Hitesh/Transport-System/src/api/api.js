import axios from 'axios';
// const apiBaseURL = 'http://192.168.29.133:5051/v1/transport';
const apiBaseURL = 'http://35.154.218.9:5051/v1/transport';

export const allApi = (dataurl, data, method) => {
    const headers = {
        'Content-Type': 'application/json',
    }
    if ('post' === method) {
        return axios.post(`${apiBaseURL}/${dataurl}`, JSON.stringify(data), { headers: headers });
    }
    if ('get' === method) {
        return axios.get(`${apiBaseURL}/${dataurl}`);
    }
    if ('delete' === method) {
        return axios.delete(`${apiBaseURL}/${dataurl}`);
    }
    if ('put' === method) {
        return axios?.put(`${apiBaseURL}/${dataurl}`, data);
    }
};

export const allApiWithHeaderToken = (dataurl, data, method) => {
    let token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    }
    if ('post' === method) {
        return axios.post(`${apiBaseURL}/${dataurl}`, JSON.stringify(data), { headers: headers });
    }
    if ('get' === method) {
        return axios.get(`${apiBaseURL}/${dataurl}`, { headers: headers });
    }
    if ('delete' === method) {
        return axios.delete(`${apiBaseURL}/${dataurl}`, { headers: headers });
    }
    if ('put' === method) {
        return axios?.put(`${apiBaseURL}/${dataurl}`, data, { headers: headers });
    }
};