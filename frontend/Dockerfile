# Imagen de desarrollo del frontend
FROM node:24-alpine

# Se instala la misma version de pnpm que usa el proyecto
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable && corepack prepare pnpm@10.33.2 --activate

WORKDIR /app

# Primero solo las dependencias: si no cambian, Docker reutiliza esta capa
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

EXPOSE 5173

# --host permite entrar a Vite desde fuera del contenedor
CMD ["pnpm", "dev", "--host"]
