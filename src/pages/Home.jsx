import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerProductos, guardarProductos } from '../data/Products.js';
import ProductoService from '../services/ProductoService.js';
import ProductCard from '../components/organisms/ProductCard.jsx';

const WHATSAPP_NUMERO = '56954233246';

const ordenarCervezasPrimero = (lista) => {
  const esCerveza = (p) => {
    const texto = `${p.categoria || ''} ${p.nombre || ''} ${p.estilo || ''}`.toLowerCase();
    return (
      texto.includes('cerveza') ||
      texto.includes('botella') ||
      texto.includes('growler') ||
      texto.includes('schop') ||
      texto.includes('ipa') ||
      texto.includes('blonde') ||
      texto.includes('lager') ||
      texto.includes('stout') ||
      texto.includes('ámbar') ||
      texto.includes('ambar')
    );
  };

  return [...lista].sort((a, b) => Number(esCerveza(b)) - Number(esCerveza(a)));
};

export function Home() {
  const [productos, setProductos] = useState(obtenerProductos());

  useEffect(() => {
    ProductoService.getAllProductos()
      .then((lista) => {
        if (Array.isArray(lista) && lista.length > 0) {
          setProductos(lista);
          guardarProductos(lista);
        }
      })
      .catch(() => {
        // Si el backend tarda en responder, mantiene el catálogo local
      });
  }, []);

  const destacados = ordenarCervezasPrimero(productos).slice(0, 3);

  return (
    <div>
      {/* 1. HERO OSCURO EDITORIAL */}
      <section className="gh-hero">
        <div className="container py-5">
          <div className="row">
            <div className="col-lg-7">
              <p className="gh-kicker mb-2">Curacaví · Ruta 68 Km 45</p>
              <h1 className="gh-hero-title mb-3">
                Cerveza artesanal fresca, directo desde nuestro patio.
              </h1>
              <p className="lead text-light opacity-75 mb-4">
                Elaborada en lotes pequeños en Curacaví. Pide nuestras botellas de 330 cc
                y growlers de 1.9 L con despacho a casa, o ven a disfrutar schops y parrilla
                al aire libre.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/productos" className="btn btn-gh-gold">
                  Ver cervezas y carta
                </Link>
                <Link
                  to="/contacto"
                  className="btn btn-outline-light fw-semibold px-4 py-2 d-flex align-items-center"
                >
                  📍 Cómo llegar
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SECCIÓN NUESTRA HISTORIA / IDENTIDAD */}
      <section className="py-5 gh-section-soft">
        <div className="container py-3">
          <div className="row align-items-center g-4">
            <div className="col-lg-5">
              <p className="gh-kicker mb-1">Nuestra Cervecería</p>
              <h2 className="h2 fw-bold text-white mb-0">
                Tradición cervecera y ambiente familiar en Curacaví
              </h2>
              <div className="gh-divider" />
            </div>
            <div className="col-lg-7">
              <p className="text-light opacity-75 mb-3">
                En <strong className="text-white">Cervecería Green House</strong> combinamos
                recetas artesanales con carácter —como nuestra Blonde Brasil, Lost Cat, IPA
                Compa y San Juan— junto a un patio cervecero pensado para desconectarse a
                pasos de la Ruta 68.
              </p>
              <p className="text-light opacity-75 mb-4">
                Ya sea que quieras llenar tu growler recién tirado del barril para llevar a
                casa o pasar la tarde entre schops helados, ribs ahumadas y noches de bingo,
                siempre hay una pinta esperando por ti.
              </p>
              <Link to="/nosotros" className="btn btn-outline-light btn-sm fw-semibold px-3">
                Conocer más sobre Green House →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FORMATOS Y MODALIDAD DE COMPRA */}
      <section className="py-5">
        <div className="container">
          <div className="text-center mb-4">
            <p className="gh-kicker mb-1">Cómo disfrutarla</p>
            <h2 className="h3 fw-bold text-white">Nuestros formatos</h2>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="gh-format-card rounded p-4 h-100">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fs-3">🍾</span>
                  <span className="badge text-bg-success">🚚 Envío y Retiro</span>
                </div>
                <h3 className="h5 fw-bold mb-2">Botellas 330 cc</h3>
                <p className="small text-secondary mb-3">
                  Formato individual bien frío, ideal para armar tu mix artesanal y pedir
                  con despacho a domicilio o retiro en local.
                </p>
                <span className="fw-bold text-primary">Desde $2.500</span>
              </div>
            </div>

            <div className="col-md-4">
              <div className="gh-format-card rounded p-4 h-100">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fs-3">🫙</span>
                  <span className="badge text-bg-success">🚚 Envío y Retiro</span>
                </div>
                <h3 className="h5 fw-bold mb-2">Growlers 1.9 L</h3>
                <p className="small text-secondary mb-3">
                  Botellón de vidrio llenado directo desde el barril para mantener todo el
                  aroma y frescura en tu junta en casa.
                </p>
                <span className="fw-bold text-primary">Desde $8.000</span>
              </div>
            </div>

            <div className="col-md-4">
              <div className="gh-format-card rounded p-4 h-100">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fs-3">🍻</span>
                  <span className="badge text-bg-warning">Solo en el local</span>
                </div>
                <h3 className="h5 fw-bold mb-2">Schops & Parrilla</h3>
                <p className="small text-secondary mb-3">
                  Pintas de 500 cc recién tiradas, papas bravas y ribs ahumadas a la leña
                  exclusivas para disfrutar en nuestro patio.
                </p>
                <span className="fw-bold text-primary">Desde $4.000</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. DESTACADOS DE LA CARTA */}
      <section className="py-5 gh-section-soft">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-4">
            <div>
              <p className="gh-kicker mb-1">La Carta</p>
              <h2 className="h3 fw-bold text-white mb-0">Favoritas de la casa</h2>
            </div>
            <Link to="/productos" className="btn btn-outline-light btn-sm fw-semibold">
              Ver todos los productos →
            </Link>
          </div>

          <div className="row">
            {destacados.map((producto) => (
              <ProductCard key={producto.id} producto={producto} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. BANDA OSCURA: PATIO CERVECERO, HORARIOS Y RESERVAS */}
      <section className="gh-dark-band py-5">
        <div className="container py-2">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <p className="gh-kicker mb-1">Visítanos</p>
              <h2 className="h3 fw-bold text-white mb-2">
                Patio Cervecero Green House
              </h2>
              <p className="text-light opacity-75 mb-3">
                Te esperamos de <strong>miércoles a sábado, de 14:00 a 22:00 hrs</strong> en{' '}
                <strong>Ruta 68 Km 45, Curacaví</strong>. Noches de bingo, feria de las
                pulgas, música y cerveza fresca directo del barril.
              </p>
            </div>
            <div className="col-lg-4 d-flex flex-wrap gap-2 justify-content-lg-end">
              <a
                href={`https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
                  'Hola Green House! Quiero consultar por horarios o reservar mesa.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-gh-gold"
              >
                💬 Reservar por WhatsApp
              </a>
              <Link to="/contacto" className="btn btn-outline-light">
                Ver mapa
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;