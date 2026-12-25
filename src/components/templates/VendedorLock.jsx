import React from 'react';
import { Navigate } from 'react-router-dom';
import { obtenerSesion } from '../../data/Products.js';

export function VendedorLock({ children }) {
  const sesion = obtenerSesion();
  const rol = sesion && sesion.rol ? sesion.rol.toLowerCase() : '';

  if (!sesion || (rol !== 'vendedor' && rol !== 'admin')) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default VendedorLock;