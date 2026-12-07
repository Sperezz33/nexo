// Uso: node scripts/verificar.ts https://tu-app.vercel.app
// Node 22.18 o superior ejecuta TypeScript sin compilar.
import { comprobarPublicacion } from "./comprobarPublicacion.ts";

const API = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";
const [frontend, api = API] = process.argv.slice(2);

if (!frontend) {
  console.error("Falta la URL del frontend: node scripts/verificar.ts <url> [url-api]");
  process.exitCode = 1;
} else {
  const resultado = await comprobarPublicacion(frontend, api);
  console.log(JSON.stringify(resultado));
  process.exitCode = resultado.lista ? 0 : 1;
}
