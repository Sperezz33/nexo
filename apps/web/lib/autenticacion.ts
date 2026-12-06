import { z } from "zod";

// Autenticación del paso 19. Solo importa zod: el taller lo comprueba aislado.
export type Credenciales = { usuario: string; clave: string };

const usuarioSchema = z.object({
  id: z.number().int().positive(),
  usuario: z.string(),
  rol: z.enum(["operador", "coordinador"]),
});
const sesionSchema = z.object({ token: z.string().min(1), expiraEn: z.string(), usuario: usuarioSchema });

export type Usuario = z.infer<typeof usuarioSchema>;
export type Sesion = z.infer<typeof sesionSchema>;

const API_POR_DEFECTO = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

function base(): string {
  try {
    return (process.env.NEXT_PUBLIC_NEXO_API || API_POR_DEFECTO).replace(/\/+$/, "");
  } catch {
    return API_POR_DEFECTO;
  }
}

// Distingue los tres fallos posibles:
// - HTTP (400, 401, 409…): Error con el mensaje de la API y status numérico.
// - Red: el fetch rechaza con un Error sin status y se propaga.
// - Respuesta exitosa con otra forma: Error("Respuesta inválida") sin status.
async function pedir(ruta: string, opciones: { token?: string; cuerpo?: unknown } = {}): Promise<unknown> {
  const headers: Record<string, string> = {};
  if (opciones.token) headers.Authorization = `Bearer ${opciones.token}`;
  const init: RequestInit = { method: ruta === "/auth/me" ? "GET" : "POST", headers };
  if (opciones.cuerpo !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(opciones.cuerpo);
  }
  const respuesta = await fetch(`${base()}${ruta}`, init);
  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status}`;
    try {
      const datos = await respuesta.json();
      if (typeof datos?.error?.mensaje === "string") mensaje = datos.error.mensaje;
    } catch {
      // Sin cuerpo JSON.
    }
    throw Object.assign(new Error(mensaje), { status: respuesta.status });
  }
  if (respuesta.status === 204) return undefined;
  return respuesta.json();
}

function validar<T>(esquema: z.ZodType<T>, datos: unknown): T {
  const resultado = esquema.safeParse(datos);
  if (!resultado.success) throw new Error("Respuesta inválida");
  return resultado.data;
}

// El servidor asigna id y rol: el formulario solo envía usuario y clave.
export async function registrarUsuario(datos: Credenciales): Promise<Sesion> {
  return validar(sesionSchema, await pedir("/auth/registro", { cuerpo: datos }));
}

export async function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  return validar(sesionSchema, await pedir("/auth/login", { cuerpo: datos }));
}

export async function obtenerUsuarioActual(token: string): Promise<Usuario> {
  return validar(usuarioSchema, await pedir("/auth/me", { token }));
}

// 204 sin cuerpo: termina sin leer JSON.
export async function cerrarSesion(token: string): Promise<void> {
  await pedir("/auth/logout", { token });
}
