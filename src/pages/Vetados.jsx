import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import VetadoService from '../services/VetadoService.js';

const FOTO_RESPALDO = '/imagenes/growlers-hero.jpg';

export function Vetados() {
  const [clientes, setClientes] = useState([]);
  const [nombre, setNombre] = useState('');
  const [dedicatoria, setDedicatoria] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [claveArchivo, setClaveArchivo] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarClientes();
  }, []);

  const cargarClientes = async () => {
    setCargando(true);
    setError('');
    try {
      const data = await VetadoService.listar();
      setClientes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'No se pudo cargar la galería de clientes felices.'
      );
    } finally {
      setCargando(false);
    }
  };

  const manejarArchivo = (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    if (archivo.size > 1.5 * 1024 * 1024) {
      setError(
        'La imagen es muy pesada (máximo 1.5 MB). Usa una más liviana o pega una URL.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFotoUrl(reader.result);
      setError('');
    };
    reader.readAsDataURL(archivo);
  };

  const agregarCliente = async (e) => {
    e.preventDefault();
    setError('');

    if (!nombre.trim() || !dedicatoria.trim()) {
      setError('El nombre del cliente y el mensaje son obligatorios.');
      return;
    }

    setGuardando(true);
    try {
      await VetadoService.crear({
        nombre: nombre.trim(),
        motivo: dedicatoria.trim(),
        foto: fotoUrl.trim(),
      });
      setNombre('');
      setDedicatoria('');
      setFotoUrl('');
      setClaveArchivo((prev) => prev + 1);
      await cargarClientes();
    } catch (err) {
      setError(
        err.response?.data?.error || 'Error al publicar en la galería.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const eliminarCliente = async (id) => {
    setError('');
    try {
      await VetadoService.eliminar(id);
      await cargarClientes();
    } catch (err) {
      setError(
        err.response?.data?.error || 'Error al quitar la foto de la galería.'
      );
    }
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold text-primary mb-1">
            🍻 Galería de Clientes Felices
          </h1>
          <p className="text-secondary small mb-0">
            Muro de comunidad de Green House Curacaví — Administrado por el equipo
          </p>
        </div>
        <Link to="/admin" className="btn btn-outline-secondary btn-sm">
          ← Volver al Panel Admin
        </Link>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="row g-4">
        <div className="col-lg-4">
          <form onSubmit={agregarCliente} className="card border-0 shadow-sm p-4">
            <h2 className="h5 fw-bold mb-3">Subir foto de cliente feliz</h2>

            <div className="mb-3">
              <label className="form-label">Nombre o Grupo</label>
              <input
                type="text"
                className="form-control"
                placeholder="Ej: Familia Rojas / Carlos y amigos"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Foto (URL)</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://i.ibb.co/..."
                value={fotoUrl.startsWith('data:') ? '' : fotoUrl}
                onChange={(e) => setFotoUrl(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">O subir foto desde el equipo</label>
              <input
                key={claveArchivo}
                type="file"
                accept="image/*"
                className="form-control"
                onChange={manejarArchivo}
              />
            </div>

            {fotoUrl && (
              <div
                className="mb-3 bg-light border rounded p-2 d-flex align-items-center justify-content-center"
                style={{ height: '170px' }}
              >
                <img
                  src={fotoUrl}
                  alt="Vista previa"
                  style={{
                    maxHeight: '100%',
                    maxWidth: '100%',
                    objectFit: 'contain',
                    borderRadius: '6px',
                  }}
                />
              </div>
            )}

            <div className="mb-3">
              <label className="form-label">Dedicatoria / Mensaje</label>
              <textarea
                rows="3"
                className="form-control"
                placeholder="Ej: Disfrutando una IPA Compa en el patio este sábado..."
                value={dedicatoria}
                onChange={(e) => setDedicatoria(e.target.value)}
              ></textarea>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 fw-semibold"
              disabled={guardando}
            >
              {guardando ? 'Publicando...' : 'Publicar en la galería'}
            </button>
          </form>
        </div>

        <div className="col-lg-8">
          {cargando ? (
            <div className="card border-0 shadow-sm p-5 text-center text-secondary">
              Cargando galería de clientes felices...
            </div>
          ) : clientes.length === 0 ? (
            <div className="card border-0 shadow-sm p-5 text-center text-secondary">
              Aún no hay fotos publicadas en la galería de clientes felices.
            </div>
          ) : (
            <div className="row g-3">
              {clientes.map((c) => (
                <div key={c.id} className="col-md-6">
                  <div className="card h-100 border-0 shadow-sm">
                    <div
                      className="bg-light d-flex align-items-center justify-content-center p-2 border-bottom"
                      style={{ height: '280px' }}
                    >
                      <img
                        src={c.foto || FOTO_RESPALDO}
                        alt={c.nombre}
                        style={{
                          maxHeight: '100%',
                          maxWidth: '100%',
                          objectFit: 'contain',
                          borderRadius: '6px',
                        }}
                      />
                    </div>
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <h3 className="h6 fw-bold mb-0">{c.nombre}</h3>
                        <span className="badge text-bg-warning text-dark">
                          🍻 Cliente Feliz
                        </span>
                      </div>
                      <p className="small text-secondary mb-2">{c.motivo}</p>
                      <div className="small text-muted">
                        Publicado: {c.fecha}
                      </div>
                    </div>
                    <div className="card-footer bg-white border-0 pt-0">
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm w-100"
                        onClick={() => eliminarCliente(c.id)}
                      >
                        Quitar de la galería
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Vetados;