import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const authHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

class AuthService {
  async login(credenciales) {
    const response = await axios.post(`${BASE_URL}/auth/login`, credenciales);
    return response.data;
  }

  async registro(datos) {
    const response = await axios.post(`${BASE_URL}/auth/registro`, datos);
    return response.data;
  }

  async sesion() {
    const response = await axios.get(`${BASE_URL}/auth/sesion`, {
      headers: authHeaders(),
    });
    return response.data;
  }

  async renovarToken() {
    const response = await axios.post(
      `${BASE_URL}/auth/renovar`,
      {},
      { headers: authHeaders() }
    );
    if (response.data?.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  }

  async logout() {
    localStorage.removeItem('token');
    const response = await axios.post(`${BASE_URL}/auth/logout`);
    return response.data;
  }

  async esAdmin() {
    const response = await axios.get(`${BASE_URL}/auth/es-admin`, {
      headers: authHeaders(),
    });
    return response.data;
  }

  async listarUsuarios() {
    const response = await axios.get(`${BASE_URL}/auth/usuarios`, {
      headers: authHeaders(),
    });
    return Array.isArray(response.data) ? response.data : [];
  }
}

export default new AuthService();