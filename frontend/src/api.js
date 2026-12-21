import axios from 'axios';

// withCredentials sends the HttpOnly JWT cookie automatically; JS never reads the token.
export const api = axios.create({ baseURL: '/api', withCredentials: true });
