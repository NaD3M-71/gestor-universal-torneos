# Gestor Universal de Torneos - Frontend

Frontend desarrollado en **React** con **TypeScript**, **Vite** y **Tailwind CSS**, estructurado bajo una arquitectura modular por dominios (*feature-based*).

---

## Diseño y Paleta de Colores

La interfaz sigue la identidad visual del proyecto integrada en Tailwind CSS:

| Color | Hex | Uso Principal |
| :--- | :--- | :--- |
| **Grafito Oscuro** | `#212529` | Fondos oscuros, estructuras y textos principales |
| **Azul Acero** | `#457B9D` | Bordes, acentos institucionales y elementos secundarios |
| **Dorado Brillante** | `#E9C46A` | Títulos de jerarquía, coronas, destaques y llamadas a la acción |
| **Verde Victoria** | `#2A9D8F` | Confirmaciones, victorias, inscripciones y éxito |
| **Neutro Claro** | `#F8F9FA` | Fondos de tarjetas claras y modales |
| **Alerta** | `#F4A261` | Partidos empatados y advertencias |
| **Peligro** | `#E76F51` | Partidos perdidos, errores de validación y eliminaciones |

---

## Estructura de Carpetas (Architecture by Features)

```text
src/
├── features/               # Módulos encapsulados por dominio
│   ├── auth/               # Autenticación y control de sesión
│   ├── enfrentamientos/    # Carga de resultados y listados de partidos
│   ├── equipos/            # Gestión e inscripción de equipos
│   ├── fases/              # Tablas de posiciones, cuadros de eliminación, desempates y cierres
│   ├── home/               # Vista principal / inicio
│   ├── publico/            # Vista pública de solo lectura para espectadores (`/torneos/:id/ver`)
│   └── torneos/            # Creación, edición, gestión y listado de torneos
├── shared/                 # Recursos globales reutilizables
│   ├── api/                # Cliente Axios (`axiosClient.ts`), manejo de errores y QueryClient
│   ├── components/         # Componentes UI globales (`Layout`, `Navbar`, `ProtectedRoute`, `FeedbackHost`)
│   ├── docs/               # Documentación de recursos compartidos
│   ├── stores/             # Stores globales (`useFeedbackStore.ts`)
│   ├── tests/              # Pruebas de utilidades y recursos compartidos
│   └── utils/              # Validadores y helpers compartidos
├── tests/                  # Suite de pruebas por feature y helpers (`renderWithQueryClient.tsx`)
├── App.tsx                 # Enrutador principal de la aplicación
├── index.css               # Importación de Tailwind CSS y tema global (`@theme`)
├── main.tsx                # Punto de entrada de la aplicación
└── setupTests.ts           # Configuración inicial del entorno de pruebas
```

## Configuración del Cliente HTTP (Axios)

El cliente HTTP reside en `src/shared/api/axiosClient.ts` y es el único punto por el que el frontend llama a la API. Toma la URL base de la variable `VITE_API_URL` y envía las cookies en cada petición (`withCredentials`), necesario para la sesión con JWT en cookie httpOnly.

La variable se define en el `.env` de la raíz del repositorio (el mismo que usa el backend; ver `.env.example`). Vite lo lee desde ahí gracias a `envDir` en `vite.config.ts`:

```text
VITE_API_URL=http://localhost:3000/api
```

Si la variable no está definida, el cliente usa `http://localhost:3000/api`. Para que las cookies funcionen entre el frontend (puerto 5173) y el backend (puerto 3000), el CORS del backend debe permitir ese origen con credenciales.


## Comandos disponibles 

| Script | Qué hace |
| --- | --- |
| `pnpm dev` | Levanta el servidor de desarrollo con Vite. |
| `pnpm build` | Compila TypeScript (tsc -b) y genera el build de producción. |
| `pnpm lint` | Ejecuta ESLint en el frontend. |
| `pnpm preview` | Sirve en local el build de producción. |
| `pnpm test` | Ejecuta las pruebas con Vitest (vitest run). |
| `pnpm test:watch` | Ejecuta Vitest en modo observación. |
| `pnpm pnpm test:coverage` | Ejecuta los tests generando reporte de cobertura. |

