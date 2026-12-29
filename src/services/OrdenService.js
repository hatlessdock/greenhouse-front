import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const authHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

class OrdenService {
  async crearOrden(datos) {
    const response = await axios.post(`${BASE_URL}/ordenes`, datos, {
      headers: authHeaders(),
    });
    return response.data;
  }

  async listarOrdenes() {
    const response = await axios.get(`${BASE_URL}/ordenes`, {
      headers: authHeaders(),
    });
    const data = response.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (data && data._embedded) {
      const listas = Object.values(data._embedded);
      if (listas.length > 0 && Array.isArray(listas[0])) {
        return listas[0];
      }
    }
    return [];
  }

  async obtenerOrden(id) {
    const response = await axios.get(`${BASE_URL}/ordenes/${id}`, {
      headers: authHeaders(),
    });
    return response.data;
  }
}

export default new OrdenService();