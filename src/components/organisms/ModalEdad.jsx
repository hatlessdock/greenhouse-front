import React, { useState } from 'react';

const CLAVE_EDAD = 'greenhouseMayor18';

export function ModalEdad() {
  const [confirmado, setConfirmado] = useState(
    () => localStorage.getItem(CLAVE_EDAD) === 'si'
  );
  const [rechazado, setRechazado] = useState(false);

  if (confirmado) {
    return null;
  }

  const aceptar = () => {
    localStorage.setItem(CLAVE_EDAD, 'si');
    setConfirmado(true);
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: 'rgba(18, 15, 12, 0.88)', zIndex: 2000 }}
    >
      <div
        className="card border-0 shadow-lg text-center p-4"
        style={{ maxWidth: '440px', width: '100%' }}
      >
        <div className="display-4 mb-2">🍺</div>
        <h2 className="h4 fw-bold text-primary mb-2">
          Green House — Curacaví
        </h2>
        <p className="text-secondary mb-4">
          Este sitio ofrece cervezas artesanales. Para ingresar, confirma que eres
          mayor de 18 años.
        </p>

        {rechazado ? (
          <div className="alert alert-warning mb-0">
            Lo sentimos, el acceso y venta de alcohol es exclusivo para mayores de 18 años.
          </div>
        ) : (
          <div className="d-grid gap-2">
            <button type="button" className="btn btn-primary btn-lg" onClick={aceptar}>
              Sí, soy mayor de 18 años
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setRechazado(true)}
            >
              No, soy menor de edad
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ModalEdad;