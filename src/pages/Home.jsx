import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  obtenerProductos,
  guardarProductos,
} from '../data/Products.js';
import ProductCard from '../components/organisms/ProductCard.jsx';
import ProductoService from '../services/ProductoService.js';
import CategoriaService from '../services/CategoriaService.js';


const WHATSAPP_NUMERO = '56954233246';
const MSG_TOUR = encodeURIComponent(
  'Hola Green House! Me gustaría consultar disponibilidad y valores para el Tour Cervecero en Curacaví 🍺'
);

const CATEGORIAS_RESPALDO = [
  'Botellas 330 cc',
  'Growlers 1.9 L',
  'Schops (Local)',
  'Cocina & Taproom',
];

const FORMATOS_CERVEZA = [
  {
    icono: '🍺',
    titulo: 'Schop en el Local',
    medida: '500 cc',
    precio: 'Desde $4.000',
    detalle: 'Servido bien helado directo de barril en nuestro patio al aire libre.',
    categoria: 'Schops (Local)',
  },
  {
    icono: '🍾',
    titulo: 'Botella Individual',
    medida: '330 cc',
    precio: 'Desde $2.500',
    detalle: 'Ideal para probar distintos estilos o armar tu pack para llevar a casa.',
    categoria: 'Botellas 330 cc',
  },
  {
    icono: '🏺',
    titulo: 'Botellón / Growler',
    medida: '1.9 L (1.900 cc)',
    precio: 'Desde $8.000',
    detalle: 'Llenado fresco al momento directo desde la línea. ¡Trae tu botellón y recarga!',
    categoria: 'Growlers 1.9 L',
  },
];

export function Home() {
  const [productos, setProductos] = useState(() => {
    const datos = obtenerProductos();
    return Array.isArray(datos) ? datos : [];
  });
  const [categorias, setCategorias] = useState(CATEGORIAS_RESPALDO);

  useEffect(() => {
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

    CategoriaService.listarCategorias()
      .then((lista) => {
        if (Array.isArray(lista) && lista.length > 0) {
          const nombres = [];
          for (let i = 0; i < lista.length; i++) {
            if (lista[i].nombre) {
              nombres.push(lista[i].nombre);
            }
          }
          if (nombres.length > 0) {
            setCategorias(nombres);
          }
        }
      })
      .catch(() => {
        setCategorias(CATEGORIAS_RESPALDO);
      });
  }, []);

  const destacados = productos.slice(0, 3);

  return (
    <>
      {}
      <section className="container mt-4">
        <div className="hero-greenhouse p-4 p-md-5 shadow">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <span className="badge bg-warning text-dark mb-3 px-3 py-2">
                LA CERVECERÍA DE CURACAVÍ · RUTA 68 KM 45
              </span>
              <h1 className="display-5 fw-bold mb-3">
                Cerveza Artesanal con Identidad
              </h1>
              <p className="lead mb-4 opacity-90">
                Fría, natural y local. Elaboramos nuestras propias recetas en
                Curacaví —<strong>Blonde Brasil</strong>, <strong>Lost Cat</strong>,{' '}
                <strong>IPA Compa</strong> y <strong>San Juan</strong>— disponibles en
                schop de 500 cc en nuestro patio, botellas de 330 cc y botellones de 1.9 L.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/productos" className="btn btn-ambar btn-lg">
                  Ver carta y formatos
                </Link>
                <a
                  href="#tour-cervecero"
                  className="btn btn-outline-light btn-lg"
                >
                  Tours cerveceros
                </a>
              </div>
            </div>

            <div className="col-lg-5 text-center">
              <img
                src="/imagenes/growlers-hero.jpg"
                alt="Growlers artesanales Green House Curacaví"
                className="img-fluid rounded-4 shadow"
                style={{ maxHeight: '300px', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Formatos, cc y precios referenciales */}
      <section className="container my-5">
        <div className="text-center mb-4">
          <span className="text-uppercase small fw-bold text-primary">
            Elige cómo disfrutarla
          </span>
          <h2 className="h3 fw-bold mt-1">Nuestros Formatos y Precios</h2>
        </div>

        <div className="row g-4">
          {FORMATOS_CERVEZA.map((f) => (
            <div key={f.titulo} className="col-md-4">
              <div className="card border-0 shadow-sm h-100 text-center p-4">
                <div className="fs-1 mb-2">{f.icono}</div>
                <h3 className="h5 fw-bold mb-1">{f.titulo}</h3>
                <div className="mb-2">
                  <span className="badge text-bg-dark px-3 py-2 me-2">
                    {f.medida}
                  </span>
                  <span className="badge bg-warning text-dark px-3 py-2">
                    {f.precio}
                  </span>
                </div>
                <p className="small text-secondary mb-3">{f.detalle}</p>
                <div className="mt-auto">
                  <Link to="/productos" className="btn btn-outline-primary btn-sm">
                    Ver {f.categoria}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Sección destacada: Tour Cervecero */}
      <section id="tour-cervecero" className="container my-5">
        <div
          className="card border-0 shadow overflow-hidden"
          style={{ backgroundColor: '#1e1915', color: '#f7f5f0' }}
        >
          <div className="card-body p-4 p-md-5">
            <div className="row align-items-center g-4">
              <div className="col-lg-7">
                <span className="badge bg-warning text-dark mb-2 px-3 py-2">
                  EXPERIENCIA EN PLANTA · CURACAVÍ
                </span>
                <h2 className="h3 fw-bold text-white mb-3">
                  Tours Cerveceros: Conoce cómo hacemos nuestra cerveza
                </h2>
                <p className="opacity-75 mb-3">
                  Te invitamos a recorrer nuestra planta en Curacaví y vivir de cerca
                  todo el proceso artesanal detrás de cada pinta. Ideal para grupos de
                  amigos, familias, paseos de fin de semana o salidas de empresa.
                </p>
                <ul className="list-unstyled small mb-4">
                  <li className="mb-2">
                    🌾 <strong>Recorrido guiado:</strong> conoce los granos, lúpulos,
                    maceración, cocción y fermentación paso a paso.
                  </li>
                  <li className="mb-2">
                    🍻 <strong>Degustación guiada:</strong> prueba nuestros estilos
                    (Blonde, Ámbar, IPA y ediciones especiales) explicados por el cervecero.
                  </li>
                  <li className="mb-0">
                    🍖 <strong>Patio cervecero:</strong> quédate después del tour a
                    disfrutar papas bravas, parrilla y música en vivo.
                  </li>
                </ul>
                <div className="d-flex flex-wrap gap-2">
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMERO}?text=${MSG_TOUR}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-ambar fw-semibold"
                  >
                    💬 Consultar y reservar Tour
                  </a>
                  <Link to="/contacto" className="btn btn-outline-light">
                    Ver ubicación y horarios
                  </Link>
                </div>
              </div>

              <div className="col-lg-5 text-center">
                <div
                  className="p-4 rounded-4 border border-success"
                  style={{ backgroundColor: 'rgba(27, 94, 32, 0.28)' }}
                >
                  <div className="display-4 mb-2">🏭🍺</div>
                  <h3 className="h5 fw-bold text-white mb-2">
                    Tour Guiado + Degustación
                  </h3>
                  <p className="small opacity-75 mb-3">
                    Cupos con reserva previa por WhatsApp. Ubicados en Ruta 68 Km 45,
                    Curacaví.
                  </p>
                  <span className="badge text-bg-success px-3 py-2">
                    Miércoles a Sábado · 14:00 a 22:00 hrs
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Categorías */}
      <section className="container my-5">
        <h2 className="h4 fw-bold mb-3">Explora nuestra carta</h2>
        <div className="d-flex flex-wrap gap-2">
          {categorias.map((cat) => (
            <Link
              key={cat}
              to="/categorias"
              className="btn btn-outline-primary btn-sm px-3"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Productos destacados (fila de 3 simétrica) */}
      <section className="container my-5">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <h2 className="h4 fw-bold mb-0">Destacados de la casa</h2>
          <Link to="/productos" className="btn btn-outline-primary btn-sm">
            Ver toda la carta →
          </Link>
        </div>

        {destacados.length === 0 ? (
          <div className="alert alert-light border text-center py-4">
            Cargando las cervezas de Green House...
          </div>
        ) : (
          <div className="row">
            {destacados.map((producto) => (
              <ProductCard key={producto.id} producto={producto} />
            ))}
          </div>
        )}
      </section>

      {/* 6. Invitación al Patio y Eventos */}
      <section className="container my-5">
        <div className="card border-0 shadow-sm overflow-hidden">
          <div className="card-body p-4 p-md-5 bg-white">
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <h3 className="h4 fw-bold text-primary mb-2">
                  Vive el Patio Cervecero en Curacaví
                </h3>
                <p className="text-secondary mb-3">
                  Cada semana tenemos panoramas en Green House: Noches de Bingo,
                  Feria de las Pulgas, música en vivo, parrilla y schops recién
                  servidos. Síguenos en Instagram para enterarte de todas las fechas.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <Link to="/blog" className="btn btn-primary">
                    Ver cartelera de eventos
                  </Link>
                  <a
                    href="https://www.instagram.com/greenhousebeer/"
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline-primary"
                  >
                    Ir a @greenhousebeer
                  </a>
                </div>
              </div>
              <div className="col-lg-4 text-center">
                <div
                  className="p-4 rounded-4"
                  style={{ backgroundColor: 'var(--gh-verde-suave)' }}
                >
                  <div className="fs-1 mb-2">🍻</div>
                  <div className="fw-bold text-primary">¡Te esperamos!</div>
                  <div className="small text-secondary mt-1">
                    Ruta 68 Km 45 · Curacaví
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;