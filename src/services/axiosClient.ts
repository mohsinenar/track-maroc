import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://trackmaroc.com/api',
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'Content-Type: multipart/form-data'
  },
});

export default axiosClient;
