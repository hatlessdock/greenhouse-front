import React from 'react';
import { Navigate } from 'react-router-dom';
import { obtenerSesion } from '../../data/Products.js';

export function AdminLock({ children }) {
  const sesion = obtenerSesion();
  const token = localStorage.getItem('token');

  if (!sesion || !token) {
    return <Navigate to="/login" replace />;
  }

  if (sesion.rol !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default AdminLock;