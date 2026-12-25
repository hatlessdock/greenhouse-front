import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Alert } from 'react-bootstrap';
import Text from '../components/atoms/Text.jsx';
import Button from '../components/atoms/Button.jsx';
import BlogService from '../services/BlogService.js';
import AuthService from '../services/AuthService.js';

export function Blog() {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [esAdmin, setEsAdmin] = useState(false);

  // Estado del formulario de nuevo evento
  const [titulo, setTitulo] = useState('');
  const [fecha, setFecha] = useState('');
  const [autor, setAutor] = useState('Green House Curacaví');
  const [imagenUrl, setImagenUrl] = useState('');
  const [resumen, setResumen] = useState('');
  const [contenido, setContenido] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const cargarBlogs = async () => {
    try {
      const data = await BlogService.listarBlog();
      setBlogs(data);
    } catch (err) {
      console.log('Error al obtener eventos del backend:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarBlogs();

    const token = localStorage.getItem('token');
    if (token) {
      AuthService.sesion()
        .then((data) => {
          if (data?.rol === 'admin' || data?.usuario?.rol === 'admin') {
            setEsAdmin(true);
          }
        })
        .catch(() => setEsAdmin(false));
    }
  }, []);

  const handleCrearEvento = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    if (!titulo.trim()) {
      setError('El título del evento es obligatorio.');
      return;
    }

    setGuardando(true);
    try {
      await BlogService.crearBlog({
        titulo: titulo.trim(),
        fecha: fecha || null,
        autor: autor.trim() || 'Green House Curacaví',
        imagenUrl: imagenUrl.trim(),
        resumen: resumen.trim(),
        contenido: contenido.trim(),
      });

      setTitulo('');
      setFecha('');
      setImagenUrl('');
      setResumen('');
      setContenido('');
      setMensaje('Evento publicado correctamente.');
      await cargarBlogs();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo publicar el evento.');
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este evento?')) return;
    setError('');
    setMensaje('');
    try {
      await BlogService.eliminarBlog(id);
      setMensaje('Evento eliminado.');
      await cargarBlogs();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo eliminar el evento.');
    }
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <h2>Cargando eventos...</h2>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Text variant="h1" className="h3 mb-2">
        Eventos y Novedades
      </Text>
      <Text variant="p" className="text-secondary mb-4">
        Música en vivo, lanzamientos de barriles y panoramas en nuestro patio de Curacaví.
      </Text>

      {esAdmin && (
        <Card className="border-0 shadow-sm mb-4 p-3">
          <Card.Body>
            <h2 className="h5 fw-bold mb-3">Publicar nuevo evento (Admin)</h2>
            {mensaje && <Alert variant="success">{mensaje}</Alert>}
            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleCrearEvento}>
              <Row className="g-3">
                <Col md={6}>
                  <Form.Label>Título *</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Ej: Tarde de Rock y Schop en el Patio"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    required
                  />
                </Col>
                <Col md={3}>
                  <Form.Label>Fecha</Form.Label>
                  <Form.Control
                    type="date"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                  />
                </Col>
                <Col md={3}>
                  <Form.Label>Autor</Form.Label>
                  <Form.Control
                    type="text"
                    value={autor}
                    onChange={(e) => setAutor(e.target.value)}
                  />
                </Col>
                <Col md={12}>
                  <Form.Label>URL Imagen directa (https://i.ibb.co/...)</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Opcional: enlace directo de ImgBB"
                    value={imagenUrl}
                    onChange={(e) => setImagenUrl(e.target.value)}
                  />
                </Col>
                <Col md={12}>
                  <Form.Label>Resumen corto</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Se muestra en la tarjeta del evento"
                    value={resumen}
                    onChange={(e) => setResumen(e.target.value)}
                  />
                </Col>
                <Col md={12}>
                  <Form.Label>Contenido completo</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Detalles del horario, bandas, promociones, etc."
                    value={contenido}
                    onChange={(e) => setContenido(e.target.value)}
                  />
                </Col>
                <Col md={12}>
                  <Button type="submit" variant="success" disabled={guardando}>
                    {guardando ? 'Publicando...' : 'Publicar evento'}
                  </Button>
                </Col>
              </Row>
            </Form>
          </Card.Body>
        </Card>
      )}

      {blogs.length === 0 ? (
        <p className="text-secondary">Aún no hay eventos publicados.</p>
      ) : (
        <Row className="g-4">
          {blogs.map((post) => (
            <Col md={6} key={post.id}>
              <Card className="card-producto border-0 shadow-sm h-100 overflow-hidden">
                <div style={{ width: '100%', height: '280px', overflow: 'hidden' }}>
                  <img
                    src={post.imagenUrl || post.imagen}
                    alt={post.titulo}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 25%',
                      display: 'block',
                    }}
                  />
                </div>
                <Card.Body>
                  <small className="text-secondary d-block mb-1">
                    {post.fecha} — Por {post.autor}
                  </small>
                  <Text variant="h2" className="h5 fw-bold">
                    {post.titulo}
                  </Text>
                  <Text variant="p" className="text-secondary small">
                    {post.resumen}
                  </Text>
                  <div className="d-flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => navigate(`/blog/${post.id}`)}
                    >
                      Leer artículo completo
                    </Button>
                    {esAdmin && (
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleEliminar(post.id)}
                      >
                        Eliminar
                      </Button>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}

export default Blog;