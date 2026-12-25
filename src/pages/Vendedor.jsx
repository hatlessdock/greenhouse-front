import React, { useState, useEffect } from 'react';
import { formatoClp } from '../data/Products.js';
import ProductoService from '../services/ProductoService.js';
import OrdenService from '../services/OrdenService.js';

export function Vendedor() {
  const [vista, setVista] = useState('productos');
  const [productos, setProductos] = useState([]);
  const [ordenes, setOrdenes] = useState([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setCargando(true);
    try {
      const dataProductos = await ProductoService.getAllProductos();
      if (Array.isArray(dataProductos)) {
        setProductos(dataProductos);
      }

      const dataOrdenes = await OrdenService.listarOrdenes();
      if (Array.isArray(dataOrdenes)) {
        setOrdenes(dataOrdenes);
      }
    } catch (error) {
      console.log('Error cargando datos para vendedor:', error);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Panel de Vendedor</h1>
          <p className="text-secondary small mb-0">
            Consulta de productos y órdenes (solo lectura)
          </p>
        </div>

        <div className="btn-group">
          <button
            type="button"
            className={`btn btn-sm ${
              vista === 'productos' ? 'btn-primary' : 'btn-outline-primary'
            }`}
            onClick={() => {
              setVista('productos');
              setOrdenSeleccionada(null);
            }}
          >
            Productos ({productos.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${
              vista === 'ordenes' ? 'btn-primary' : 'btn-outline-primary'
            }`}
            onClick={() => {
              setVista('ordenes');
              setProductoSeleccionado(null);
            }}
          >
            Órdenes ({ordenes.length})
          </button>
        </div>
      </div>

      {cargando ? (
        <div className="card border-0 shadow-sm p-5 text-center text-secondary">
          Cargando información...
        </div>
      ) : vista === 'productos' ? (
        <div className="row g-4">
          <div className={productoSeleccionado ? 'col-lg-7' : 'col-12'}>
            <div className="card border-0 shadow-sm p-4">
              <h2 className="h5 mb-3">Lista de Productos</h2>
              {productos.length === 0 ? (
                <p className="text-secondary small mb-0">No hay productos registrados.</p>
              ) : (
                productos.map((p) => (
                  <div
                    key={p.id}
                    className="border-bottom py-2 d-flex justify-content-between align-items-center flex-wrap gap-2"
                  >
                    <div>
                      <strong>{p.nombre}</strong> ({p.categoria}) —{' '}
                      <span className="text-primary fw-bold">
                        {formatoClp(p.precio)}
                      </span>{' '}
                      <span className="badge text-bg-light border">
                        Stock: {p.stock ?? 0}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => setProductoSeleccionado(p)}
                    >
                      Ver detalle
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {productoSeleccionado && (
            <div className="col-lg-5">
              <div className="card border-0 shadow-sm p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 className="h5 mb-0">Detalle del Producto</h2>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setProductoSeleccionado(null)}
                  >
                    Cerrar
                  </button>
                </div>

                {(productoSeleccionado.imagenUrl || productoSeleccionado.imagen) && (
                  <div
                    className="bg-light border rounded p-2 mb-3 d-flex align-items-center justify-content-center"
                    style={{ height: '200px' }}
                  >
                    <img
                      src={productoSeleccionado.imagenUrl || productoSeleccionado.imagen}
                      alt={productoSeleccionado.nombre}
                      style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                    />
                  </div>
                )}

                <h3 className="h6 fw-bold">{productoSeleccionado.nombre}</h3>
                <p className="small text-secondary mb-2">
                  {productoSeleccionado.descripcion || 'Sin descripción.'}
                </p>
                <ul className="list-group list-group-flush small">
                  <li className="list-group-item px-0">
                    <strong>Categoría:</strong> {productoSeleccionado.categoria}
                  </li>
                  <li className="list-group-item px-0">
                    <strong>Estilo:</strong> {productoSeleccionado.estilo || 'No especificado'}
                  </li>
                  <li className="list-group-item px-0">
                    <strong>Precio:</strong> {formatoClp(productoSeleccionado.precio)}
                  </li>
                  <li className="list-group-item px-0">
                    <strong>Stock disponible:</strong> {productoSeleccionado.stock ?? 0}
                  </li>
                  <li className="list-group-item px-0">
                    <strong>Descuento:</strong> {productoSeleccionado.descuento ?? 0}%
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="row g-4">
          <div className={ordenSeleccionada ? 'col-lg-7' : 'col-12'}>
            <div className="card border-0 shadow-sm p-4">
              <h2 className="h5 mb-3">Lista de Órdenes</h2>
              {ordenes.length === 0 ? (
                <p className="text-secondary small mb-0">No hay órdenes registradas.</p>
              ) : (
                ordenes.map((o, index) => {
                  const codigo = o.nroOrden || (o.id ? 'ORDER-' + o.id : `#${index + 1}`);
                  return (
                    <div
                      key={o.id || index}
                      className="border-bottom py-2 d-flex justify-content-between align-items-center flex-wrap gap-2"
                    >
                      <div>
                        <strong>{codigo}</strong>{' '}
                        <span className="badge text-bg-secondary">{o.estado}</span>
                        <div className="small text-primary fw-semibold">
                          Total: {formatoClp(o.total || 0)}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => setOrdenSeleccionada(o)}
                      >
                        Ver detalle
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {ordenSeleccionada && (
            <div className="col-lg-5">
              <div className="card border-0 shadow-sm p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 className="h5 mb-0">Detalle de la Orden</h2>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setOrdenSeleccionada(null)}
                  >
                    Cerrar
                  </button>
                </div>

                <ul className="list-group list-group-flush small mb-3">
                  <li className="list-group-item px-0">
                    <strong>Código:</strong>{' '}
                    {ordenSeleccionada.nroOrden || `ORDER-${ordenSeleccionada.id}`}
                  </li>
                  <li className="list-group-item px-0">
                    <strong>Estado:</strong> {ordenSeleccionada.estado}
                  </li>
                  <li className="list-group-item px-0">
                    <strong>Total:</strong> {formatoClp(ordenSeleccionada.total || 0)}
                  </li>
                </ul>

                <h3 className="h6 fw-bold">Productos incluidos</h3>
                {Array.isArray(ordenSeleccionada.items) && ordenSeleccionada.items.length > 0 ? (
                  <ul className="list-group list-group-flush small">
                    {ordenSeleccionada.items.map((it, idx) => (
                      <li key={idx} className="list-group-item px-0 d-flex justify-content-between">
                        <span>
                          {it.productoNombre || it.nombre} × {it.cantidad}
                        </span>
                        <span className="fw-semibold">
                          {it.precioUnitario ? formatoClp(it.precioUnitario * it.cantidad) : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="small text-secondary mb-0">Sin detalle de ítems.</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Vendedor;