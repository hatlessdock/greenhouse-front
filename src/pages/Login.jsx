import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Container, Card, Button } from 'react-bootstrap';

import FormField from '../components/molecules/FormField.jsx';
import Input from '../components/atoms/Input.jsx';
import { iniciarSesion } from '../data/Products.js';
import AuthService from '../services/AuthService.js';

const PATRON_CORREO = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PATRON_PASSWORD = /^(?=.*[A-Z])(?=.*[0-9\W_]).{6,100}$/;

export function Login() {
  const navigate = useNavigate();
  const [errorLogin, setErrorLogin] = useState('');
  const [cargando, setCargando] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { email: '', password: '' } });

  const onSubmit = async (data) => {
    setErrorLogin('');
    setCargando(true);

    try {
      const response = await AuthService.login({
        email: data.email.trim(),
        password: data.password,
      });

      let usuario = null;
      if (response && response.usuario) {
        usuario = response.usuario;
      } else if (response && response.data && response.data.usuario) {
        usuario = response.data.usuario;
      } else if (response && response.email) {
        usuario = response;
      }

      if (!usuario) {
        setErrorLogin('Email o contraseña incorrectos.');
        return;
      }

      const token = response?.token || response?.data?.token;
      if (token) {
        localStorage.setItem('token', token);
      }

      iniciarSesion({
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        fechaNacimiento: usuario.fechaNacimiento || '',
        direccion: usuario.direccion || '',
      });

      if (window.actualizarNavbar) {
        window.actualizarNavbar();
      }

      const rol = usuario.rol ? usuario.rol.toLowerCase() : '';
      if (rol === 'admin') {
        navigate('/admin');
      } else if (rol === 'vendedor') {
        navigate('/vendedor');
      } else {
        navigate('/');
      }
    } catch (error) {
      const status = error.response?.status;
      if (status === 401 || status === 400) {
        setErrorLogin(
          error.response?.data?.error || 'Email o contraseña incorrectos.'
        );
      } else {
        setErrorLogin(
          'El servidor está despertando o tardó demasiado. Intenta nuevamente en unos segundos.'
        );
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <Container className="py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-4">
              <h1 className="h4 fw-bold mb-1 text-center text-primary">
                Iniciar sesión
              </h1>
              <p className="small text-secondary text-center mb-4">
                Accede a tu cuenta de Green House
              </p>

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                {errorLogin && (
                  <div className="alert alert-danger py-2" role="alert">
                    {errorLogin}
                  </div>
                )}

                <FormField htmlFor="login-email" label="Email" error={errors.email?.message}>
                  <Input
                    id="login-email"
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

                <FormField
                  htmlFor="login-pass"
                  label="Contraseña"
                  error={errors.password?.message}
                >
                  <Input
                    id="login-pass"
                    type="password"
                    className={errors.password ? 'is-invalid' : ''}
                    {...register('password', {
                      required: 'La contraseña es obligatoria.',
                      pattern: {
                        value: PATRON_PASSWORD,
                        message:
                          'Debe tener mínimo 6 caracteres, al menos 1 mayúscula y 1 número o símbolo.',
                      },
                    })}
                  />
                </FormField>

                <Button type="submit" variant="primary" className="w-100" disabled={cargando}>
                  {cargando ? 'Conectando...' : 'Entrar'}
                </Button>
              </form>

              <p className="small text-center text-secondary mt-3 mb-0">
                ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
              </p>
            </Card.Body>
          </Card>
        </div>
      </div>
    </Container>
  );
}

export default Login;