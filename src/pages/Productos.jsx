import React, { useState, useEffect } from 'react';
import {
  obtenerProductos,
  guardarProductos,
  categoriasIniciales,
  esDespachable,
} from '../data/Products.js';
import ProductCard from '../components/organisms/ProductCard.jsx';
import ProductoService from '../services/ProductoService.js';

export function Productos() {
  const [productos, setProductos] = useState(obtenerProductos());
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [modalidad, setModalidad] = useState('todos'); // 'todos' | 'envio' | 'local'

  useEffect(() => {
    fetchProductos();
  }, []);

  const fetchProductos = () => {
    ProductoService.getAllProductos()
      .then((lista) => {
        if (Array.isArray(lista) && lista.length > 0) {
          setProductos(lista);
          guardarProductos(lista);
        }
      })
      .catch((error) => {
        console.log('Error al obtener productos del backend:', error);
      });
  };

  const cambiarModalidad = (nueva) => {
    setModalidad(nueva);
    setCategoria('Todas');
  };

  const categoriasDisponibles = Array.from(
    new Set([...categoriasIniciales, ...productos.map((p) => p.categoria)])
  ).filter((cat) => {
    if (modalidad === 'envio') return esDespachable({ categoria: cat });
    if (modalidad === 'local') return !esDespachable({ categoria: cat });
    return true;
  });

  const filtrados = productos.filter((p) => {
    const texto = busqueda.toLowerCase().trim();
    const coincide =
      !texto ||
      p.nombre.toLowerCase().includes(texto) ||
      (p.estilo && p.estilo.toLowerCase().includes(texto));
    const porCategoria = categoria === 'Todas' || p.categoria === categoria;
    const porModalidad =
      modalidad === 'todos' ||
      (modalidad === 'envio' && esDespachable(p)) ||
      (modalidad === 'local' && !esDespachable(p));

    return coincide && porCategoria && porModalidad;
  });

  return (
    <div className="container py-5">
      <h1 className="h3 mb-3">Nuestros productos</h1>

      {/* Selector rápido: Envío a casa vs Solo en el local */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        <button
          type="button"
          className={`btn ${
            modalidad === 'todos' ? 'btn-primary' : 'btn-outline-primary'
          }`}
          onClick={() => cambiarModalidad('todos')}
        >
          Ver toda la carta
        </button>
        <button
          type="button"
          className={`btn ${
            modalidad === 'envio' ? 'btn-success' : 'btn-outline-success'
          }`}
          onClick={() => cambiarModalidad('envio')}
        >
          🚚 Para envío a casa (Botellas 330 cc y Growlers)
        </button>
        <button
          type="button"
          className={`btn ${
            modalidad === 'local' ? 'btn-dark' : 'btn-outline-dark'
          }`}
          onClick={() => cambiarModalidad('local')}
        >
          🍻 Solo consumo en el local (Schops y Cocina)
        </button>
      </div>

      {modalidad === 'envio' && (
        <div className="alert alert-success py-2 small mb-4">
          🚚 Estás viendo solo productos habilitados para <strong>despacho a domicilio</strong> y retiro en local (Botellas 330 cc y Growlers 1.9 L).
        </div>
      )}

      {modalidad === 'local' && (
        <div className="alert alert-warning py-2 small mb-4">
          🍻 Estos productos (Schops y Cocina) son exclusivos para disfrutar en nuestro patio cervecero en <strong>Ruta 68 Km 45, Curacaví</strong> (sin despacho a domicilio).
        </div>
      )}

      <div className="row g-3 mb-4 align-items-end">
        <div className="col-md-6">
          <label htmlFor="busqueda" className="form-label small">
            Buscar por nombre o estilo
          </label>
          <input
            id="busqueda"
            type="search"
            className="form-control"
            placeholder="Ej: IPA Compa, Blonde, 330 cc, Growler..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <label htmlFor="filtro-categoria" className="form-label small">
            Categoría
          </label>
          <select
            id="filtro-categoria"
            className="form-select"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
          >
            <option value="Todas">Todas</option>
            {categoriasDisponibles.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-2">
          <span className="badge text-bg-light border w-100 py-2">
            {filtrados.length} resultado{filtrados.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {filtrados.length === 0 ? (
        <div className="alert alert-light border text-center py-5">
          <p className="mb-0 text-secondary">
            No se encontraron productos que coincidan con tu búsqueda 🍺
          </p>
        </div>
      ) : (
        <div className="row">
          {filtrados.map((producto) => (
            <ProductCard key={producto.id} producto={producto} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Productos;