# 🍺 La Taberna de Snorlax — Frontend

Tienda online de cervezas inspirada en el Mundo Pokémon. Cliente SPA en React 18 + Vite que consume la API REST del backend.

## Integrantes

- Sergio Cerda
- Mateo Hormaeche
- Matias Contreras

## Enlaces

- Backend: https://github.com/SonMatoh/Taberna-de-Snorlax-Back
- Aplicación web: https://cerveceria-kappa.vercel.app
- API: https://cerveceria-cp7c.onrender.com/api
- Swagger UI: https://cerveceria-cp7c.onrender.com/swagger-ui/index.html

## Estructura

```
src/
├── components/
│   ├── atoms/           Text, Input, Image, Button
│   ├── molecules/       Texts, FormField, CartItem, CardBody
│   ├── organisms/       ProductCard, Navbar, Footer
│   └── templates/       PageTemplate, AdminLock, VendedorLock
├── pages/               Inicio, Productos, ProductDetail, Carrito, Checkout,
│                        CompraExitosa, CompraFallida, Login, Registro, Categorias,
│                        Ofertas, Blog, BlogDetail, Nosotros, Contacto,
│                        Admin, Vetados y Vendedor
├── services/            Auth, Producto, Orden, Categoria, Ubicacion, Vetado y Blog
├── data/                Products.js: estado global y localStorage
├── test/                pruebas con Karma, Jasmine y React Testing Library
├── App.jsx              rutas de la aplicación
└── main.jsx
```

## Puesta en marcha

```bash
npm install
npm run dev      # servidor de desarrollo (http://localhost:5173)
npm run build    # build de producción en dist/
npm test         # Karma + Jasmine (modo single-run)
```

Crear un archivo `.env` en la raíz:

```
VITE_API_URL=http://localhost:8080/api
```

En producción, Vercel usa `VITE_API_URL=https://cerveceria-cp7c.onrender.com/api`. Si la variable no está definida, los servicios caen al fallback `http://localhost:8080/api`.

## Requisitos

- Node.js 18 o superior
- Navegador (Chrome, Edge, Firefox o Safari)

## Estado y navegación

El frontend usa `localStorage` para el estado de interfaz y la sesión: `carritoTaberna`, `sesionTaberna`, `token` (JWT) y el resumen del checkout. El token se envía como `Authorization: Bearer <token>` en los servicios.

Los productos, usuarios, órdenes y vetados **no se guardan en el navegador**: se consumen desde la API REST y se persisten en PostgreSQL (Neon) con migraciones Flyway. Las claves `inventarioTaberna`, `usuariosTaberna` y `ordenesTaberna` son restos del prototipo inicial y no son la fuente de verdad.

- Catálogo con búsqueda, filtros por categoría y stock disponible.
- Carrito con cantidades, descuentos y validación de stock.
- Checkout para socios y para invitado (sin crear cuenta, con dirección obligatoria si es a domicilio).
- `AdminLock` protege `/admin` y `/admin/vetados` para el rol `admin`.
- `VendedorLock` protege `/vendedor` para los roles `vendedor` y `admin`; esa vista es de solo lectura.

## Pruebas y despliegue

Las pruebas se ejecutan con `npm test` (Karma + Jasmine) y cubren componentes, páginas, carrito, checkout y rutas protegidas.

El proyecto se despliega en Vercel: root directory `.`, framework Vite, build `npm run build`, output `dist`, rama `main`. El archivo `vercel.json` incluye el rewrite SPA a `/index.html`.
