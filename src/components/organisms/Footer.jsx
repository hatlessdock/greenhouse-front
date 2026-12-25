import React from 'react';
import Text from '../atoms/Text.jsx';

const WHATSAPP_NUMERO = '56954233246';
const WHATSAPP_MENSAJE = encodeURIComponent(
  'Hola Green House! Vi su página web y quería hacer una consulta 🍺'
);

export function Footer() {
  return (
    <>
      <footer className="footer-greenhouse py-5 mt-5">
        <div className="container">
          <div className="row g-4 text-center text-md-start">
            <div className="col-md-4">
              <h5 className="fw-bold text-white mb-2">
                🍺 Green House — Curacaví
              </h5>
              <Text variant="p" className="small opacity-75 mb-1">
                Cerveza artesanal con identidad. Fría, natural y local.
              </Text>
              <Text variant="p" className="small opacity-75 mb-0">
                Estilos: IPA · Blonde · Lager · Ámbar · Stout
              </Text>
            </div>

            <div className="col-md-4">
              <h6 className="fw-bold text-white mb-2">Visítanos</h6>
              <Text variant="p" className="small opacity-75 mb-1">
                📍 Ruta 68 Km 45, Curacaví, Chile
              </Text>
              <Text variant="p" className="small opacity-75 mb-0">
                🕒 Miércoles a Sábado · Desde las 14:00 hasta las 22:00 hrs
              </Text>
            </div>

            <div className="col-md-4">
              <h6 className="fw-bold text-white mb-2">Comunidad</h6>
              <div className="d-flex justify-content-center justify-content-md-start gap-2 flex-wrap">
                <a
                  href="https://www.instagram.com/greenhousebeer/"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline-light btn-sm"
                >
                  Instagram @greenhousebeer
                </a>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMERO}?text=${WHATSAPP_MENSAJE}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-success btn-sm"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          <hr className="border-secondary my-4" />

          <div className="text-center small opacity-75">
            <Text variant="p" className="mb-1">
              <strong>Green House — La Cervecería de Curacaví</strong> &copy;{' '}
              {new Date().getFullYear()}
            </Text>
            <Text variant="p" className="mb-0">
              Venta exclusiva para mayores de 18 años. Disfruta con responsabilidad 🍻
            </Text>
          </div>
        </div>
      </footer>

      <a
        href={`https://wa.me/${WHATSAPP_NUMERO}?text=${WHATSAPP_MENSAJE}`}
        target="_blank"
        rel="noreferrer"
        className="btn-whatsapp-flotante"
        aria-label="Escribir por WhatsApp a Green House"
      >
        💬 Pedir por WhatsApp
      </a>
    </>
  );
}

export default Footer;