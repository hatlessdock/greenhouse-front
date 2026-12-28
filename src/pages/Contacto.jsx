import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';

import FormField from '../components/molecules/FormField.jsx';
import Input from '../components/atoms/Input.jsx';

const PATRON_CORREO = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const WHATSAPP_NUMERO = '56954233246';

// Si tienes las coordenadas exactas de Google Maps (ej: '-33.405123,-71.134567'),
// puedes reemplazar este texto por esas coordenadas para que la ruta sea 100% exacta.
const DESTINO_MAPA = 'Cervecería Green House, Ruta 68 Km 45, Curacaví, Chile';

const URL_COMO_LLEGAR_MAPS = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  DESTINO_MAPA
)}`;
const URL_WAZE = `https://waze.com/ul?q=${encodeURIComponent(DESTINO_MAPA)}&navigate=yes`;

export function Contacto() {
  const [exito, setExito] = useState(false);
  const [ultimoUrlWhatsApp, setUltimoUrlWhatsApp] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: { nombre: '', email: '', asunto: '', mensaje: '' },
  });

  const onSubmit = (data) => {
    const lineas = [
      'Hola Green House! Consulta desde la página web:',
      '',
      `*Nombre:* ${data.nombre.trim()}`,
      `*Email:* ${data.email.trim()}`,
      `*Asunto:* ${data.asunto.trim()}`,
      `*Mensaje:* ${data.mensaje.trim()}`,
    ];

    const urlWhatsApp = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
      lineas.join('\n')
    )}`;

    setUltimoUrlWhatsApp(urlWhatsApp);
    setExito(true);
    reset();

    window.open(urlWhatsApp, '_blank', 'noopener,noreferrer');
  };

  return (
    <Container className="py-5">
      <div className="mb-4">
        <h1 className="h2 fw-bold text-primary mb-1">Ubicación y Contacto</h1>
        <p className="text-secondary mb-0">
          Visítanos en nuestro patio cervecero en Curacaví o escríbenos para reservas,
          eventos y pedidos de growlers.
        </p>
      </div>

      <Row className="g-4">
        {/* Columna izquierda: formulario conectado a WhatsApp */}
        <Col lg={7}>
          {exito && (
            <div className="alert alert-success" role="alert">
              <p className="mb-2">
                ¡Listo! Preparamos tu mensaje para enviarlo directo a Green House por
                WhatsApp 🍻
              </p>
              {ultimoUrlWhatsApp && (
                <a
                  href={ultimoUrlWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-success btn-sm fw-semibold"
                >
                  💬 Abrir WhatsApp ahora (si no se abrió solo)
                </a>
              )}
            </div>
          )}

          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <h2 className="h5 fw-bold mb-3">Envíanos un mensaje</h2>

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <FormField htmlFor="nombre" label="Nombre" error={errors.nombre?.message}>
                  <Input
                    id="nombre"
                    type="text"
                    placeholder="Tu nombre"
                    className={errors.nombre ? 'is-invalid' : ''}
                    {...register('nombre', {
                      required: 'El nombre debe tener al menos 2 caracteres.',
                      minLength: {
                        value: 2,
                        message: 'El nombre debe tener al menos 2 caracteres.',
                      },
                    })}
                  />
                </FormField>

                <FormField htmlFor="email" label="Email" error={errors.email?.message}>
                  <Input
                    id="email"
                    type="email"
                    placeholder="tucorreo@ejemplo.cl"
                    className={errors.email ? 'is-invalid' : ''}
                    {...register('email', {
                      required: 'Ingresa tu correo electrónico.',
                      pattern: {
                        value: PATRON_CORREO,
                        message: 'Ingresa un correo electrónico válido.',
                      },
                    })}
                  />
                </FormField>

                <FormField htmlFor="asunto" label="Asunto" error={errors.asunto?.message}>
                  <Input
                    id="asunto"
                    type="text"
                    placeholder="Ej: Reserva de mesa, eventos, growlers..."
                    className={errors.asunto ? 'is-invalid' : ''}
                    {...register('asunto', {
                      required: 'El asunto es obligatorio.',
                    })}
                  />
                </FormField>

                <FormField
                  htmlFor="mensaje"
                  label="Mensaje"
                  error={errors.mensaje?.message}
                  hint="Mínimo 10 caracteres."
                >
                  <textarea
                    id="mensaje"
                    rows="4"
                    className={`form-control ${errors.mensaje ? 'is-invalid' : ''}`}
                    {...register('mensaje', {
                      required: 'El mensaje debe tener al menos 10 caracteres.',
                      minLength: {
                        value: 10,
                        message: 'El mensaje debe tener al menos 10 caracteres.',
                      },
                    })}
                  ></textarea>
                </FormField>

                <Button type="submit" variant="primary" className="w-100 fw-semibold">
                  💬 Enviar consulta por WhatsApp
                </Button>
              </form>
            </Card.Body>
          </Card>
        </Col>

        {/* Columna derecha: datos del Patio Cervecero + Mapa con Cómo llegar */}
        <Col lg={5}>
          <Card className="border-0 shadow-sm mb-4">
            <Card.Body className="p-4">
              <h2 className="h5 fw-bold text-primary mb-3">
                Patio Cervecero Green House
              </h2>
              <p className="mb-2">
                <strong>📍 Dirección:</strong> Ruta 68 Km 45, Curacaví, Región Metropolitana
              </p>
              <p className="mb-2">
                <strong>🕒 Horario habitual:</strong> Miércoles a Sábado, de 14:00 a 22:00 hrs
              </p>
              <p className="mb-3 small text-secondary">
                <em>
                  (Los horarios pueden variar en fechas de eventos especiales como Bingo o
                  Feria de las Pulgas).
                </em>
              </p>

              <div className="d-flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMERO}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-success btn-sm"
                >
                  💬 WhatsApp directo
                </a>
                <a
                  href="https://www.instagram.com/greenhousebeer/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-primary btn-sm"
                >
                  📸 @greenhousebeer
                </a>
              </div>
            </Card.Body>
          </Card>

          <Card className="border-0 shadow-sm overflow-hidden">
            <div className="ratio ratio-4x3">
              <iframe
                title="Mapa Cervecería Green House Curacaví"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  DESTINO_MAPA
                )}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
              ></iframe>
            </div>
            <Card.Footer className="bg-white p-3">
              <div className="d-grid gap-2 d-sm-flex">
                <a
                  href={URL_COMO_LLEGAR_MAPS}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm flex-fill fw-semibold"
                >
                  📍 Cómo llegar (Google Maps)
                </a>
                <a
                  href={URL_WAZE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-secondary btn-sm flex-fill fw-semibold"
                >
                  🚗 Ir con Waze
                </a>
              </div>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Contacto;