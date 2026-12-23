import express, { Application } from 'express';
import { existsSync } from 'fs';
import path from 'path';
import cors from 'cors';
import routes from './routes';
import {
  errorHandler,
  notFoundHandler,
} from './middlewares/errors/errorHandler';
import cookieParser from 'cookie-parser';

const app: Application = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Rutas
app.use('/api', routes);

// En la imagen de produccion el frontend compilado queda en la carpeta public.
// En desarrollo esa carpeta no existe y este bloque no hace nada.
const carpetaFrontend = path.resolve(__dirname, '../public');
if (existsSync(carpetaFrontend)) {
  app.use(express.static(carpetaFrontend));

  // Las pantallas las resuelve React Router en el navegador, asi que cualquier
  // GET que no sea de la API devuelve index.html (por ejemplo, al recargar).
  app.get('/{*ruta}', (req, res, next) => {
    if (req.path === '/api' || req.path.startsWith('/api/')) {
      next();
      return;
    }
    res.sendFile(path.join(carpetaFrontend, 'index.html'));
  });
}

// Manejo de errores: siempre al final, después de todas las rutas
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
