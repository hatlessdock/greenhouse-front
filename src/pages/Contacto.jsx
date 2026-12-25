import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';

import FormField from '../components/molecules/FormField.jsx';
import Input from '../components/atoms/Input.jsx';

const PATRON_CORREO = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const WHATSAPP_NUMERO = '56954233246';

export function Contacto() {
  const [exito, setExito] = useState(false);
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
    window.open(urlWhatsApp, '_blank');

    setExito(true);
    reset();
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
              ¡Listo! Se abrió WhatsApp con tu mensaje redactado para enviarlo directo a
              Green House 🍻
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

                <Button type="submit" variant="primary" className="w-100">
                  Enviar consulta por WhatsApp
                </Button>
              </form>
            </Card.Body>
          </Card>
        </Col>

        {/* Columna derecha: datos del Patio Cervecero + Mapa */}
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
                *(Los horarios pueden variar en fechas de eventos especiales como Bingo o
                Feria de las Pulgas).*
              </p>

              <div className="d-flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMERO}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-success btn-sm"
                >
                  💬 WhatsApp directo
                </a>
                <a
                  href="https://www.instagram.com/greenhousebeer/"
                  target="_blank"
                  rel="noreferrer"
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
                src="https://maps.google.com/maps?q=Ruta+68+Km+45+Curacavi+Chile&t=&z=14&ie=UTF8&iwloc=&output=embed"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
              ></iframe>
            </div>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Contacto;