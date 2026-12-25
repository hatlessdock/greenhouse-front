import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const authHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

class VetadoService {
  async listar() {
    const response = await axios.get(`${BASE_URL}/vetados`, {
      headers: authHeaders(),
    });
    return Array.isArray(response.data) ? response.data : [];
  }

  async crear(datos) {
    const response = await axios.post(`${BASE_URL}/vetados`, datos, {
      headers: authHeaders(),
    });
    return response.data;
  }

  async eliminar(id) {
    const response = await axios.delete(`${BASE_URL}/vetados/${id}`, {
      headers: authHeaders(),
    });
    return response.data;
  }
}

export default new VetadoService();