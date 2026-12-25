import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar as BootstrapNavbar, Nav, Container } from 'react-bootstrap';

import Button from '../atoms/Button.jsx';
import {
  contarItems,
  obtenerSesion,
  cerrarSesion,
  esAdmin,
} from '../../data/Products.js';

const links = [
  { ruta: '/', texto: 'Inicio' },
  { ruta: '/productos', texto: 'Carta' },
  { ruta: '/categorias', texto: 'Categorías' },
  { ruta: '/ofertas', texto: 'Promos' },
  { ruta: '/blog', texto: 'Eventos' },
  { ruta: '/nosotros', texto: 'El Patio' },
  { ruta: '/contacto', texto: 'Ubicación' },
];

export function Navbar() {
  const [, setActualizar] = useState(0);
  const navigate = useNavigate();

  window.actualizarNavbar = () => setActualizar((n) => n + 1);

  const totalItems = contarItems();
  const sesion = obtenerSesion();
  const rolActual = sesion && sesion.rol ? sesion.rol.toLowerCase() : '';
  const esVendedor = rolActual === 'vendedor';
  const esAdministrador =
    rolActual === 'admin' || (sesion && esAdmin(sesion.email));

  const salir = () => {
    cerrarSesion();
    setActualizar((n) => n + 1);
    navigate('/');
  };

  return (
    <BootstrapNavbar
      expand="xl"
      sticky="top"
      data-bs-theme="dark"
      className="navbar-greenhouse shadow-sm"
    >
      <Container>
        <BootstrapNavbar.Brand
          as={Link}
          to={esVendedor ? '/vendedor' : '/'}
          className="fw-bold d-flex align-items-center gap-2"
        >
          <span>🍺</span>
          <span>GREEN HOUSE</span>
          <span className="badge text-bg-success fw-normal d-none d-sm-inline">
            Curacaví
          </span>
        </BootstrapNavbar.Brand>

        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {esVendedor ? (
              <Nav.Link as={Link} to="/vendedor">
                Panel Vendedor
              </Nav.Link>
            ) : (
              <>
                {links.map((link) => (
                  <Nav.Link key={link.ruta} as={Link} to={link.ruta}>
                    {link.texto}
                  </Nav.Link>
                ))}
                {esAdministrador && (
                  <Nav.Link
                    as={Link}
                    to="/admin"
                    className="text-warning fw-semibold"
                  >
                    Admin
                  </Nav.Link>
                )}
              </>
            )}
          </Nav>

          <div className="d-flex align-items-center gap-3 flex-wrap mt-2 mt-lg-0">
            {sesion ? (
              <>
                <span className="small text-light opacity-75">
                  Hola, <strong>{sesion.nombre.split(' ')[0]}</strong>
                </span>
                <Button variant="outline-light" size="sm" onClick={salir}>
                  Salir
                </Button>
              </>
            ) : (
              <>
                <Nav.Link
                  as={Link}
                  to="/login"
                  className="small text-light fw-semibold"
                >
                  Iniciar sesión
                </Nav.Link>
                <span className="text-secondary">|</span>
                <Nav.Link
                  as={Link}
                  to="/registro"
                  className="small text-light fw-semibold"
                >
                  Registrarse
                </Nav.Link>
              </>
            )}

            {!esVendedor && (
              <Link to="/carrito" className="btn btn-ambar btn-sm">
                🛒 Pedido ({totalItems})
              </Link>
            )}
          </div>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
}

export default Navbar;