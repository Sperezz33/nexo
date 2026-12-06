# Instalación de NEXO

Gestor elegido: npm
Motivo: viene incluido con Node, así que cualquier persona que clone el repositorio puede instalar sin herramientas extra. Vercel y GitHub Actions lo detectan por `package-lock.json` sin configuración adicional, y las guías del taller usan sus comandos. El proyecto conserva un solo lockfile (`package-lock.json`); no se deben generar `pnpm-lock.yaml` ni `yarn.lock`, porque dos lockfiles pueden resolver versiones distintas de la misma dependencia.

Instalación reproducible con npm: npm ci
Equivalente en pnpm: pnpm install --frozen-lockfile
Equivalente en Yarn moderno: yarn install --immutable

Las tres órdenes instalan exactamente lo que dice el lockfile y fallan si el lockfile no coincide con `package.json`, en vez de actualizarlo en silencio. `npm install` se usa solo al añadir o cambiar una dependencia; después se confirma el `package-lock.json` resultante.

Versión de Node utilizada: v24.14.1 (npm 11.11.0). Mínimo requerido: Node 22.12.

## Pasos

1. Copiar `.env.example` a `.env` (`VITE_API_URL` apunta al catálogo v1).
2. `npm ci`
3. `npm run dev` y abrir la dirección que muestra Vite (http://localhost:5173).

Resultado comprobado: el laboratorio muestra «18 héroes disponibles» con sus retratos. Sin conexión aparece el error con el botón Reintentar.
