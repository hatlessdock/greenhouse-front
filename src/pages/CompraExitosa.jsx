import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatoClp } from '../data/Products.js';

const CLAVE_RESUMEN = 'resumenCompra';

function leerResumen() {
  try {
    const guardado = localStorage.getItem(CLAVE_RESUMEN);
    return guardado ? JSON.parse(guardado) : null;
  } catch {
    return null;
  }
}

function etiquetaPago(codigo) {
  if (codigo === 'transferencia') return 'Transferencia bancaria';
  if (codigo === 'efectivo') return 'Efectivo al retirar / recibir';
  if (codigo === 'tarjeta') return 'Tarjeta (débito / crédito en local)';
  return codigo || 'Por coordinar';
}

export function CompraExitosa() {
  const resumen = leerResumen();
  const [copiado, setCopiado] = useState(false);

  const direccionTexto = [
    resumen?.datos?.direccion,
    resumen?.datos?.comuna,
    resumen?.datos?.region,
  ]
    .filter(Boolean)
    .join(', ');

  const esTransferencia =
    resumen?.datos?.pago === 'transferencia' && resumen?.datosTransferencia;

  const copiarDatosTransferencia = async () => {
    if (!resumen?.datosTransferencia) return;
    const d = resumen.datosTransferencia;
    const texto = [
      `Titular: ${d.titular}`,
      `RUT: ${d.rut}`,
      `Banco: ${d.banco}`,
      `Tipo de cuenta: ${d.tipoCuenta}`,
      `N° de cuenta: ${d.numeroCuenta}`,
      `Correo: ${d.correo}`,
      `Monto: ${formatoClp(resumen.total || 0)}`,
      resumen.nroOrden ? `Asunto / Orden: ${resumen.nroOrden}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm text-center">
            <div className="card-body p-5">
              <div className="display-4 mb-3">🍻</div>
              <h1 className="h3 fw-bold text-primary">
                ¡Pedido registrado en Green House!
              </h1>

              {resumen?.nroOrden && (
                <p className="fw-bold fs-5 text-dark mb-2">
                  Código de pedido: {resumen.nroOrden}
                </p>
              )}

              <p className="text-secondary mb-3">
                Tu pedido quedó guardado correctamente. Si WhatsApp no se abrió de forma
                automática, presiona el botón de abajo para enviarnos tu orden y coordinar
                el pago o retiro. ¡Salud!
              </p>

              {resumen?.urlWhatsApp && (
                <a
                  href={resumen.urlWhatsApp}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-success btn-lg fw-semibold"
                >
                  💬 Enviar pedido por WhatsApp
                </a>
              )}
            </div>
          </div>

          {esTransferencia && (
            <div className="card border-0 shadow-sm mt-4">
              <div className="card-body p-4 text-start">
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                  <h2 className="h5 fw-bold text-primary mb-0">
                    Datos para transferencia bancaria
                  </h2>
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      copiado ? 'btn-success' : 'btn-outline-primary'
                    }`}
                    onClick={copiarDatosTransferencia}
                  >
                    {copiado ? '✓ ¡Datos copiados!' : 'Copiar datos'}
                  </button>
                </div>

                <ul className="list-unstyled small mb-3">
                  <li>
                    <strong>Titular:</strong> {resumen.datosTransferencia.titular}
                  </li>
                  <li>
                    <strong>RUT:</strong> {resumen.datosTransferencia.rut}
                  </li>
                  <li>
                    <strong>Banco:</strong> {resumen.datosTransferencia.banco}
                  </li>
                  <li>
                    <strong>Tipo de cuenta:</strong> {resumen.datosTransferencia.tipoCuenta}
                  </li>
                  <li>
                    <strong>N° de cuenta:</strong> {resumen.datosTransferencia.numeroCuenta}
                  </li>
                  <li>
                    <strong>Correo:</strong> {resumen.datosTransferencia.correo}
                  </li>
                  <li>
                    <strong>Monto a transferir:</strong> {formatoClp(resumen.total || 0)}
                  </li>
                </ul>

                <p className="small text-secondary mb-0">
                  Recuerda enviarnos el comprobante por WhatsApp indicando tu código de pedido{' '}
                  <strong>{resumen.nroOrden}</strong>.
                </p>
              </div>
            </div>
          )}

          {resumen && (
            <div className="resumen-caja p-4 mt-4 text-start">
              <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
                <h2 className="h5 fw-bold mb-0">
                  Resumen del pedido{' '}
                  {resumen.nroOrden ? `(${resumen.nroOrden})` : ''}
                </h2>
                <span className="badge text-bg-success align-self-start">
                  Registrado
                </span>
              </div>

              <ul className="list-unstyled">
                {resumen.items?.map((item, idx) => {
                  const precioUnit =
                    item.precioFinal ?? item.precioUnitario ?? item.precio ?? 0;
                  return (
                    <li
                      key={item.id || item.productoId || idx}
                      className="d-flex justify-content-between small mb-2"
                    >
                      <span>
                        {item.nombre || item.productoNombre} × {item.cantidad}
                      </span>
                      <span className="fw-semibold">
                        {formatoClp(precioUnit * item.cantidad)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {resumen.descuento > 0 && (
                <div className="border-top pt-2 mb-2 small text-secondary">
                  <div className="d-flex justify-content-between">
                    <span>Subtotal</span>
                    <span>{formatoClp(resumen.subtotal || 0)}</span>
                  </div>
                  <div className="d-flex justify-content-between text-success">
                    <span>Descuento</span>
                    <span>-{formatoClp(resumen.descuento)}</span>
                  </div>
                </div>
              )}

              <div className="d-flex justify-content-between border-top pt-3">
                <span className="fw-bold">Total del pedido</span>
                <span className="fw-bold text-primary fs-5">
                  {formatoClp(resumen.total || 0)}
                </span>
              </div>

              <hr />
              <p className="small text-secondary mb-1">
                <strong>Cliente:</strong> {resumen.datos?.nombre} —{' '}
                {resumen.datos?.email}{' '}
                {resumen.datos?.modalidad ? `(${resumen.datos.modalidad})` : ''}
              </p>
              <p className="small text-secondary mb-1">
                <strong>Entrega:</strong>{' '}
                {resumen.datos?.entrega === 'domicilio'
                  ? `Despacho a ${direccionTexto}`
                  : 'Retiro en Green House (Ruta 68 Km 45, Curacaví)'}
              </p>
              <p className="small text-secondary mb-1">
                <strong>Forma de pago:</strong> {etiquetaPago(resumen.datos?.pago)}
              </p>
              <p className="small text-secondary mb-0">
                <strong>Fecha:</strong> {resumen.fecha}
              </p>
            </div>
          )}

          <div className="text-center mt-4">
            <Link to="/productos" className="btn btn-primary me-2">
              Ver más cervezas
            </Link>
            <Link to="/" className="btn btn-outline-secondary">
              Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CompraExitosa;