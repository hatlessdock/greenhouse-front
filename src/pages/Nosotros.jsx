import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import Image from '../components/atoms/Image.jsx';
import Text from '../components/atoms/Text.jsx';
import VetadoService from '../services/VetadoService.js';

const FOTO_RESPALDO = '/imagenes/growlers-hero.jpg';

export function Nosotros() {
  const [clientesDestacados, setClientesDestacados] = useState([]);
  const [cargandoClientes, setCargandoClientes] = useState(true);

  useEffect(() => {
    VetadoService.listar()
      .then((lista) => {
        setClientesDestacados(Array.isArray(lista) ? lista : []);
      })
      .catch(() => {
        setClientesDestacados([]);
      })
      .finally(() => {
        setCargandoClientes(false);
      });
  }, []);

  return (
    <Container className="py-5">
      <Row className="align-items-center g-4 mb-5">
        <Col lg={7}>
          <span className="badge text-bg-success mb-2 px-3 py-2">
            CURACAVÍ · RUTA 68 KM 45
          </span>
          <Text variant="h1" className="h2 fw-bold mb-3">
            Sobre Green House — La Cervecería de Curacaví
          </Text>
          <Text variant="p" className="lead text-secondary">
            Somos una cervecería artesanal familiar dedicada a crear cervezas frías,
            naturales y con identidad local.
          </Text>
          <Text variant="p" className="text-secondary">
            En nuestro patio cervecero al aire libre en Curacaví reunimos lo mejor de
            la cerveza hecha en casa —estilos IPA, Blonde, Lager, Ámbar y Stout— junto
            a buena comida a la parrilla, tours cerveceros, música, Noches de Bingo y
            Ferias de las Pulgas.
          </Text>
        </Col>
        <Col lg={5} className="text-center">
          <Image
            src="/imagenes/growlers-hero.jpg"
            alt="Cervezas artesanales Green House Curacaví"
            className="img-fluid rounded-4 shadow-sm"
            style={{ maxHeight: '280px', objectFit: 'cover' }}
          />
        </Col>
      </Row>

      <Row className="g-4 mb-5">
        <Col md={4}>
          <Card className="border-0 shadow-sm h-100 p-3">
            <Card.Body>
              <Text variant="h3" className="h5 fw-bold text-primary">
                🍺 Fría, Natural y Local
              </Text>
              <Text variant="p" className="small text-secondary mb-0">
                Recetas propias elaboradas artesanalmente en Curacaví, disponibles en
                schop de 500 cc, botellas de 330 cc y growlers de 1.9 L.
              </Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 shadow-sm h-100 p-3">
            <Card.Body>
              <Text variant="h3" className="h5 fw-bold text-primary">
                🌿 Patio Cervecero & Tours
              </Text>
              <Text variant="p" className="small text-secondary mb-0">
                Te esperamos de miércoles a sábado de 14:00 a 22:00 hrs en Ruta 68 Km 45
                con recorridos por la planta, parrilla y panoramas cada semana.
              </Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 shadow-sm h-100 p-3">
            <Card.Body>
              <Text variant="h3" className="h5 fw-bold text-primary">
                🔞 Compromiso +18
              </Text>
              <Text variant="p" className="small text-secondary mb-0">
                Promovemos el consumo responsable de alcohol. La venta de nuestras
                cervezas es exclusiva para mayores de 18 años.
              </Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Muro público de Mejores Clientes del Mes */}
      <section className="pt-4 border-top">
        <div className="text-center mb-4">
          <span className="badge bg-warning text-dark px-3 py-2 mb-2">
            COMUNIDAD GREEN HOUSE
          </span>
          <h2 className="h3 fw-bold text-primary mb-1">
            🏆 Mejores Clientes del Mes
          </h2>
          <p className="text-secondary mb-0">
            Quienes le dan vida a nuestro patio cervecero en Curacaví.
          </p>
        </div>

        {cargandoClientes ? (
          <div className="text-center text-secondary py-4">
            Cargando clientes destacados...
          </div>
        ) : clientesDestacados.length === 0 ? (
          <div className="alert alert-light border text-center py-4 text-secondary">
            Pronto anunciaremos a los clientes destacados de este mes. ¡Ven a compartir un schop y aparecer aquí! 🍻
          </div>
        ) : (
          <Row className="g-4">
            {clientesDestacados.map((cliente) => (
              <Col key={cliente.id} md={6} lg={4}>
                <Card className="border-0 shadow-sm h-100 overflow-hidden">
                  <div
                    className="bg-light d-flex align-items-center justify-content-center p-2 border-bottom"
                    style={{ height: '240px' }}
                  >
                    <img
                      src={cliente.foto || FOTO_RESPALDO}
                      alt={cliente.nombre}
                      style={{
                        maxHeight: '100%',
                        maxWidth: '100%',
                        objectFit: 'contain',
                        borderRadius: '6px',
                      }}
                    />
                  </div>
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <h3 className="h6 fw-bold mb-0">{cliente.nombre}</h3>
                      <span className="badge bg-warning text-dark">⭐ Destacado</span>
                    </div>
                    <p className="small text-secondary mb-0">{cliente.motivo}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </section>
    </Container>
  );
}

export default Nosotros;