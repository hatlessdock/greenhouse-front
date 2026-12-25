import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  obtenerCarrito,
  totalCarrito,
  vaciarCarrito,
  obtenerSesion,
  precioSocio,
  formatoClp,
  esDespachable,
} from '../data/Products.js';
import OrdenService from '../services/OrdenService.js';
import UbicacionService from '../services/UbicacionService.js';

const CLAVE_RESUMEN = 'resumenCompra';
const PATRON_CORREO = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const ID_USUARIO_INVITADO = 2;

const TELEFONO_GREENHOUSE = '56954233246';

const DATOS_TRANSFERENCIA = {
  titular: 'Cervecería Green House',
  rut: '12.467.215-5',
  banco: 'BancoEstado',
  tipoCuenta: 'Cuenta RUT / Cuenta Vista',
  numeroCuenta: '12467215',
  correo: 'pagos@greenhouse.cl',
};

function formatearFechaInput(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function obtenerLimitesEdad(edadMin = 18, edadMax = 120) {
  const hoy = new Date();
  const fechaMax = new Date(hoy.getFullYear() - edadMin, hoy.getMonth(), hoy.getDate());
  const fechaMin = new Date(hoy.getFullYear() - edadMax, hoy.getMonth(), hoy.getDate());
  return {
    min: formatearFechaInput(fechaMin),
    max: formatearFechaInput(fechaMax),
  };
}

function validarFechaNacimiento(fechaStr, edadMin = 18, edadMax = 120) {
  if (!fechaStr) {
    return 'Debes ingresar tu fecha de nacimiento.';
  }

  const partes = fechaStr.split('-');
  if (partes.length !== 3) {
    return 'Ingresa una fecha de nacimiento válida.';
  }

  const anio = Number(partes[0]);
  const mes = Number(partes[1]);
  const dia = Number(partes[2]);
  const hoy = new Date();

  let edad = hoy.getFullYear() - anio;
  const difMes = hoy.getMonth() + 1 - mes;
  if (difMes < 0 || (difMes === 0 && hoy.getDate() < dia)) {
    edad = edad - 1;
  }

  if (edad < edadMin) {
    return 'Debes ser mayor de 18 años para comprar bebidas alcohólicas.';
  }

  if (edad > edadMax) {
    return `Ingresa una fecha de nacimiento real (máximo ${edadMax} años).`;
  }

  return '';
}

function etiquetaPago(codigo) {
  if (codigo === 'transferencia') return 'Transferencia bancaria';
  if (codigo === 'efectivo') return 'Efectivo al retirar / recibir';
  if (codigo === 'tarjeta') return 'Tarjeta (débito/crédito en local)';
  return codigo;
}

function construirUrlWhatsApp(resumen) {
  const lineas = [];
  lineas.push(`Hola Green House! Quiero confirmar mi pedido *${resumen.nroOrden}*:`);
  lineas.push('');

  for (let i = 0; i < resumen.items.length; i++) {
    const it = resumen.items[i];
    lineas.push(`- ${it.nombre} x ${it.cantidad}`);
  }

  lineas.push('');
  lineas.push(`*Total:* ${formatoClp(resumen.total)}`);
  lineas.push(`*Cliente:* ${resumen.datos.nombre}`);
  lineas.push(`*Email:* ${resumen.datos.email}`);

  if (resumen.datos.entrega === 'retiro') {
    lineas.push('*Entrega:* Retiro / Consumo en Green House (Ruta 68 Km 45, Curacaví)');
  } else {
    const ubicacion = [resumen.datos.direccion, resumen.datos.comuna, resumen.datos.region]
      .filter(Boolean)
      .join(', ');
    lineas.push(`*Despacho:* ${ubicacion}`);
  }

  lineas.push(`*Medio de pago:* ${etiquetaPago(resumen.datos.pago)}`);

  if (resumen.datos.pago === 'transferencia') {
    lineas.push('');
    lineas.push('Envío mi comprobante de transferencia a continuación.');
  }

  return `https://wa.me/${TELEFONO_GREENHOUSE}?text=${encodeURIComponent(
    lineas.join('\n')
  )}`;
}

export function Checkout() {
  const carrito = obtenerCarrito();
  const sesion = obtenerSesion();
  const total = totalCarrito(sesion);
  const navigate = useNavigate();
  const limitesEdad = obtenerLimitesEdad(18, 120);
  const esTestKarma = typeof window !== 'undefined' && Boolean(window.__karma__);

  const itemsSoloLocal = carrito.filter((item) => !esDespachable(item));
  const permiteDespacho = itemsSoloLocal.length === 0;

  const direccionInicial =
    typeof sesion?.direccion === 'string'
      ? sesion.direccion
      : sesion?.direccion?.calle || '';
  const numeroInicial =
    typeof sesion?.direccion === 'object' && sesion?.direccion?.numero
      ? sesion.direccion.numero
      : '';
  const complementoInicial =
    typeof sesion?.direccion === 'object' && sesion?.direccion?.complemento
      ? sesion.direccion.complemento
      : '';
  const comunaInicial =
    typeof sesion?.comuna === 'string'
      ? sesion.comuna
      : sesion?.direccion?.comuna?.nombre || '';

  const [modoInvitado, setModoInvitado] = useState(false);

  const [nombre, setNombre] = useState(sesion?.nombre || '');
  const [email, setEmail] = useState(sesion?.email || '');
  const [fechaNacimiento, setFechaNacimiento] = useState(sesion?.fechaNacimiento || '');
  const [direccion, setDireccion] = useState(direccionInicial);
  const [numero, setNumero] = useState(numeroInicial);
  const [complemento, setComplemento] = useState(complementoInicial);
  const [regiones, setRegiones] = useState([]);
  const [comunas, setComunas] = useState([]);
  const [regionId, setRegionId] = useState('');
  const [regionNombre, setRegionNombre] = useState('');
  const [comuna, setComuna] = useState(comunaInicial);
  const [entrega, setEntrega] = useState('retiro');
  const [pago, setPago] = useState('transferencia');
  const [copiado, setCopiado] = useState(false);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!permiteDespacho && entrega === 'domicilio') {
      setEntrega('retiro');
    }
  }, [permiteDespacho, entrega]);

  useEffect(() => {
    if (esTestKarma) {
      return;
    }

    async function cargarRegiones() {
      try {
        const lista = await UbicacionService.listarRegiones();
        setRegiones(lista);
      } catch {
        setRegiones([]);
      }
    }

    cargarRegiones();
  }, [esTestKarma]);

  useEffect(() => {
    if (esTestKarma || !regionId) {
      setComunas([]);
      return;
    }

    async function cargarComunas() {
      try {
        const lista = await UbicacionService.listarComunas(regionId);
        setComunas(lista);
      } catch {
        setComunas([]);
      }
    }

    cargarComunas();
  }, [regionId, esTestKarma]);

  const copiarDatosTransferencia = async () => {
    const texto = [
      `Titular: ${DATOS_TRANSFERENCIA.titular}`,
      `RUT: ${DATOS_TRANSFERENCIA.rut}`,
      `Banco: ${DATOS_TRANSFERENCIA.banco}`,
      `Tipo de cuenta: ${DATOS_TRANSFERENCIA.tipoCuenta}`,
      `N° de cuenta: ${DATOS_TRANSFERENCIA.numeroCuenta}`,
      `Correo: ${DATOS_TRANSFERENCIA.correo}`,
      `Monto: ${formatoClp(total)}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  };

  if (carrito.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h1 className="h3 fw-bold text-primary">Finalizar pedido</h1>
        <div className="alert alert-light border py-5 mt-3">
          <p className="mb-4 text-secondary">
            No hay productos en tu pedido todavía.
          </p>
          <Link to="/productos" className="btn btn-primary">
            Ver cervezas y carta
          </Link>
        </div>
      </div>
    );
  }

  if (!sesion && !modoInvitado) {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm p-4 text-center">
              <h1 className="h4 fw-bold text-primary mb-2">
                ¿Cómo deseas continuar con tu pedido?
              </h1>
              <p className="text-secondary mb-4">
                Inicia sesión o regístrate para obtener beneficios de socio, o haz tu
                pedido rápido como invitado.
              </p>

              <div className="row g-3">
                <div className="col-md-4">
                  <div className="border rounded p-3 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <h2 className="h6 fw-bold">Ya tengo cuenta</h2>
                      <p className="small text-secondary">
                        Accede con tu correo y contraseña para autocompletar tus datos.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary w-100"
                      onClick={() => navigate('/login')}
                    >
                      Iniciar sesión
                    </button>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="border rounded p-3 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <h2 className="h6 fw-bold">Soy nuevo</h2>
                      <p className="small text-secondary">
                        Crea tu cuenta (+18) para obtener 10% de descuento en destacados.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline-primary w-100"
                      onClick={() => navigate('/registro')}
                    >
                      Registrarse
                    </button>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="border rounded p-3 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <h2 className="h6 fw-bold">Pedido rápido</h2>
                      <p className="small text-secondary">
                        Envía tu pedido sin crear cuenta y coordina directo por WhatsApp.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ambar w-100"
                      onClick={() => setModoInvitado(true)}
                    >
                      Pedir como invitado
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const manejarCambioRegion = (evento) => {
    const idSeleccionado = evento.target.value;
    setRegionId(idSeleccionado);
    setComuna('');

    let nombreEncontrado = '';
    for (let i = 0; i < regiones.length; i++) {
      if (String(regiones[i].id) === String(idSeleccionado)) {
        nombreEncontrado = regiones[i].nombre;
      }
    }
    setRegionNombre(nombreEncontrado);
  };

  const finalizarCompra = (resumen) => {
    const urlWhatsApp = construirUrlWhatsApp(resumen);
    const resumenConWhatsApp = {
      ...resumen,
      urlWhatsApp,
      datosTransferencia: DATOS_TRANSFERENCIA,
    };

    localStorage.setItem(CLAVE_RESUMEN, JSON.stringify(resumenConWhatsApp));
    vaciarCarrito();

    if (window.actualizarNavbar) {
      window.actualizarNavbar();
    }

    if (!esTestKarma) {
      window.open(urlWhatsApp, '_blank');
    }

    navigate('/compra-exitosa');
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    setErrorGeneral('');
    const nuevosErrores = {};
    const entregaFinal = permiteDespacho ? entrega : 'retiro';

    if (nombre.trim().length < 2) {
      nuevosErrores.nombre = 'El nombre debe tener al menos 2 caracteres.';
    }
    if (!PATRON_CORREO.test(email.trim())) {
      nuevosErrores.email = 'Ingresa un correo electrónico válido.';
    }
    if (!sesion) {
      const errorFecha = validarFechaNacimiento(fechaNacimiento, 18, 120);
      if (errorFecha) {
        nuevosErrores.fechaNacimiento = errorFecha;
      }
    }

    if (entregaFinal === 'domicilio' && !direccion.trim()) {
      nuevosErrores.direccion = 'Debes indicar una dirección de envío.';
    }
    if (entregaFinal === 'domicilio' && regiones.length > 0 && !regionNombre.trim()) {
      nuevosErrores.region = 'Debes seleccionar una región.';
    }
    if (entregaFinal === 'domicilio' && !comuna.trim()) {
      nuevosErrores.comuna = 'Debes indicar la comuna.';
    }

    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    const direccionCompleta = [direccion.trim(), numero.trim(), complemento.trim()]
      .filter(Boolean)
      .join(' ');

    const resumenBase = {
      nroOrden: 'GH-' + Date.now().toString().slice(-6),
      fecha: new Date().toLocaleString('es-CL'),
      items: carrito,
      total,
      datos: {
        nombre: nombre.trim(),
        email: email.trim(),
        fechaNacimiento,
        entrega: entregaFinal,
        direccion: entregaFinal === 'domicilio' ? direccionCompleta : '',
        comuna: entregaFinal === 'domicilio' ? comuna.trim() : '',
        region: entregaFinal === 'domicilio' ? regionNombre.trim() : '',
        pago,
        modalidad: sesion ? 'Socio registrado' : 'Invitado',
      },
      estado: 'pendiente',
    };

    if (esTestKarma) {
      finalizarCompra(resumenBase);
      return;
    }

    const itemsPayload = [];
    for (let i = 0; i < carrito.length; i++) {
      itemsPayload.push({
        productoId: Number(carrito[i].id),
        cantidad: Number(carrito[i].cantidad),
      });
    }

    const datosOrden = {
      usuarioId: sesion?.id ? Number(sesion.id) : ID_USUARIO_INVITADO,
      estado: 'aprobada',
      metodoPago: pago,
      entrega: entregaFinal,
      calle: entregaFinal === 'domicilio' ? direccion.trim() : null,
      numero: entregaFinal === 'domicilio' && numero.trim() ? numero.trim() : null,
      complemento:
        entregaFinal === 'domicilio' && complemento.trim() ? complemento.trim() : null,
      comuna: entregaFinal === 'domicilio' ? comuna.trim() : null,
      region:
        entregaFinal === 'domicilio' && regionNombre.trim() ? regionNombre.trim() : null,
      items: itemsPayload,
    };

    setEnviando(true);
    try {
      const ordenCreada = await OrdenService.crearOrden(datosOrden);
      const nroOrdenReal =
        ordenCreada.nroOrden ||
        (ordenCreada.id
          ? 'GH-' + String(ordenCreada.id).padStart(6, '0')
          : resumenBase.nroOrden);

      const resumenReal = {
        ...resumenBase,
        id: ordenCreada.id,
        nroOrden: nroOrdenReal,
        subtotal: ordenCreada.subtotal ?? total,
        descuento: ordenCreada.descuento ?? 0,
        total: ordenCreada.total ?? total,
        estado: ordenCreada.estado || 'aprobada',
      };

      finalizarCompra(resumenReal);
    } catch (error) {
      const mensaje =
        error.response?.data?.error ||
        'No se pudo registrar el pedido. Verifica el stock o intenta nuevamente.';
      setErrorGeneral(mensaje);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h1 className="h3 fw-bold text-primary mb-0">
          Confirmar Pedido — {sesion ? 'Socio Green House' : 'Invitado'}
        </h1>
        {!sesion && (
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => setModoInvitado(false)}
          >
            ← Cambiar opción (Iniciar sesión / Registrarse)
          </button>
        )}
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <form onSubmit={enviar} noValidate>
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h2 className="h5 fw-bold mb-3">1. Tus datos y entrega</h2>

                {errorGeneral && (
                  <div className="alert alert-danger py-2" role="alert">
                    {errorGeneral}
                  </div>
                )}

                <div className="mb-3">
                  <label htmlFor="co-nombre" className="form-label">
                    Nombre completo
                  </label>
                  <input
                    id="co-nombre"
                    type="text"
                    className={`form-control ${errores.nombre ? 'is-invalid' : ''}`}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />
                  <div className="invalid-feedback">{errores.nombre}</div>
                </div>

                <div className="mb-3">
                  <label htmlFor="co-email" className="form-label">
                    Correo electrónico
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    placeholder="tucorreo@ejemplo.cl"
                    className={`form-control ${errores.email ? 'is-invalid' : ''}`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <div className="invalid-feedback">{errores.email}</div>
                </div>

                {sesion ? (
                  <div className="alert alert-success py-2 small mb-3">
                    ✓ Mayoría de edad (+18) ya verificada en tu cuenta.
                  </div>
                ) : (
                  <div className="mb-3">
                    <label htmlFor="co-fecha" className="form-label">
                      Fecha de nacimiento (Verificación +18 años)
                    </label>
                    <input
                      id="co-fecha"
                      type="date"
                      min={limitesEdad.min}
                      max={limitesEdad.max}
                      className={`form-control ${
                        errores.fechaNacimiento ? 'is-invalid' : ''
                      }`}
                      value={fechaNacimiento}
                      onChange={(e) => setFechaNacimiento(e.target.value)}
                    />
                    <div className="invalid-feedback">{errores.fechaNacimiento}</div>
                  </div>
                )}

                <div className="mb-3">
                  <span className="form-label d-block">Modalidad de entrega</span>
                  <div className="form-check mb-1">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="entrega"
                      id="entrega-retiro"
                      value="retiro"
                      checked={entrega === 'retiro'}
                      onChange={(e) => setEntrega(e.target.value)}
                    />
                    <label className="form-check-label" htmlFor="entrega-retiro">
                      Retiro / Consumo en Green House (Ruta 68 Km 45, Curacaví)
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="entrega"
                      id="entrega-domicilio"
                      value="domicilio"
                      checked={entrega === 'domicilio'}
                      disabled={!permiteDespacho}
                      onChange={(e) => setEntrega(e.target.value)}
                    />
                    <label
                      className={`form-check-label ${
                        !permiteDespacho ? 'text-muted' : ''
                      }`}
                      htmlFor="entrega-domicilio"
                    >
                      Despacho a domicilio (solo Botellas 330 cc y Growlers 1.9 L)
                    </label>
                  </div>

                  {!permiteDespacho && (
                    <div className="alert alert-warning py-2 small mt-2 mb-0">
                      🍻 El despacho a domicilio está deshabilitado porque tu pedido incluye
                      productos exclusivos del local ({itemsSoloLocal.map((i) => i.nombre).join(', ')}).
                      Si prefieres envío a casa,{' '}
                      <Link to="/carrito" className="alert-link">
                        edita tu carrito
                      </Link>{' '}
                      y deja solo Botellas 330 cc o Growlers 1.9 L.
                    </div>
                  )}
                </div>

                {entrega === 'domicilio' && permiteDespacho && (
                  <>
                    <div className="row g-2 mb-3">
                      <div className="col-sm-8">
                        <label htmlFor="co-direccion" className="form-label">
                          Dirección
                        </label>
                        <input
                          id="co-direccion"
                          type="text"
                          placeholder="Calle o avenida"
                          className={`form-control ${
                            errores.direccion ? 'is-invalid' : ''
                          }`}
                          value={direccion}
                          onChange={(e) => setDireccion(e.target.value)}
                        />
                        <div className="invalid-feedback">{errores.direccion}</div>
                      </div>
                      <div className="col-sm-4">
                        <label htmlFor="co-numero" className="form-label">
                          Número
                        </label>
                        <input
                          id="co-numero"
                          type="text"
                          placeholder="Ej: 1234"
                          className="form-control"
                          value={numero}
                          onChange={(e) => setNumero(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="co-complemento" className="form-label">
                        Depto / Referencia (opcional)
                      </label>
                      <input
                        id="co-complemento"
                        type="text"
                        placeholder="Parcela, pasaje, depto o referencia"
                        className="form-control"
                        value={complemento}
                        onChange={(e) => setComplemento(e.target.value)}
                      />
                    </div>

                    {regiones.length > 0 && (
                      <div className="mb-3">
                        <label htmlFor="co-region" className="form-label">
                          Región
                        </label>
                        <select
                          id="co-region"
                          className={`form-select ${
                            errores.region ? 'is-invalid' : ''
                          }`}
                          value={regionId}
                          onChange={manejarCambioRegion}
                        >
                          <option value="">Selecciona una región</option>
                          {regiones.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.nombre}
                            </option>
                          ))}
                        </select>
                        <div className="invalid-feedback">{errores.region}</div>
                      </div>
                    )}

                    <div className="mb-3">
                      <label htmlFor="co-comuna" className="form-label">
                        Comuna
                      </label>
                      {comunas.length > 0 ? (
                        <select
                          id="co-comuna"
                          className={`form-select ${
                            errores.comuna ? 'is-invalid' : ''
                          }`}
                          value={comuna}
                          onChange={(e) => setComuna(e.target.value)}
                        >
                          <option value="">Selecciona una comuna</option>
                          {comunas.map((c) => (
                            <option key={c.id} value={c.nombre}>
                              {c.nombre}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id="co-comuna"
                          type="text"
                          className={`form-control ${
                            errores.comuna ? 'is-invalid' : ''
                          }`}
                          value={comuna}
                          onChange={(e) => setComuna(e.target.value)}
                        />
                      )}
                      <div className="invalid-feedback">{errores.comuna}</div>
                    </div>
                  </>
                )}

                <h2 className="h5 fw-bold mt-4 mb-3">2. Forma de pago</h2>
                <div className="mb-3">
                  <label htmlFor="co-pago" className="form-label">
                    ¿Cómo prefieres pagar?
                  </label>
                  <select
                    id="co-pago"
                    className="form-select"
                    value={pago}
                    onChange={(e) => setPago(e.target.value)}
                  >
                    <option value="transferencia">Transferencia bancaria</option>
                    <option value="efectivo">Efectivo al retirar / recibir</option>
                    <option value="tarjeta">Tarjeta (débito / crédito en local)</option>
                  </select>
                </div>

                {pago === 'transferencia' && (
                  <div className="alert alert-light border mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
                      <strong className="text-primary">Datos para transferencia</strong>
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
                    <ul className="list-unstyled small mb-2">
                      <li><strong>Titular:</strong> {DATOS_TRANSFERENCIA.titular}</li>
                      <li><strong>RUT:</strong> {DATOS_TRANSFERENCIA.rut}</li>
                      <li><strong>Banco:</strong> {DATOS_TRANSFERENCIA.banco}</li>
                      <li><strong>Tipo de cuenta:</strong> {DATOS_TRANSFERENCIA.tipoCuenta}</li>
                      <li><strong>N° de cuenta:</strong> {DATOS_TRANSFERENCIA.numeroCuenta}</li>
                      <li><strong>Correo:</strong> {DATOS_TRANSFERENCIA.correo}</li>
                      <li><strong>Monto a transferir:</strong> {formatoClp(total)}</li>
                    </ul>
                    <p className="small text-secondary mb-0">
                      Luego de transferir, confirma tu pedido y envíanos el comprobante por WhatsApp.
                    </p>
                  </div>
                )}

                <div className="form-text mb-3">
                  Al confirmar, guardaremos tu pedido y abriremos WhatsApp para
                  coordinar el pago y la entrega directo con Green House.
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 fw-bold py-2"
                  disabled={enviando}
                >
                  {enviando
                    ? 'Registrando pedido...'
                    : `Confirmar y enviar por WhatsApp — ${formatoClp(total)}`}
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="col-lg-5">
          <div className="resumen-caja p-4 sticky-lg-top">
            <h2 className="h5 fw-bold mb-3">Resumen del pedido</h2>
            <ul className="list-unstyled mb-3">
              {carrito.map((item) => {
                const despachable = esDespachable(item);
                return (
                  <li
                    key={item.id}
                    className="d-flex justify-content-between align-items-start small mb-2 gap-2"
                  >
                    <div>
                      <div>
                        {item.nombre} × {item.cantidad}
                      </div>
                      <span
                        className={`badge ${
                          despachable ? 'text-bg-success' : 'text-bg-warning'
                        }`}
                      >
                        {despachable ? '🚚 Envío y Retiro' : '🍻 Solo en local'}
                      </span>
                    </div>
                    <span className="fw-semibold text-nowrap">
                      {formatoClp(
                        precioSocio(item.precioFinal, sesion, item.id) * item.cantidad
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
            <hr />
            <div className="d-flex justify-content-between">
              <span className="fw-bold">Total</span>
              <span className="fw-bold text-primary fs-5">{formatoClp(total)}</span>
            </div>
            {sesion ? (
              <p className="small text-success mt-3 mb-0">
                ✓ Tus datos se completaron automáticamente desde tu cuenta.
              </p>
            ) : (
              <p className="small text-secondary mt-3 mb-0">
                ℹ️ Estás pidiendo como invitado. Tus datos solo se usarán para coordinar
                este pedido.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;