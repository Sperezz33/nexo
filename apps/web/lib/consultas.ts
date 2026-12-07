// GraphQL del paso 22: una sola URL (POST /graphql) y la consulta dice qué campos
// quiere. Sin imports: el taller lo comprueba aislado contra un esquema de prueba.
const API_POR_DEFECTO = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

function base(): string {
  try {
    return (process.env.NEXT_PUBLIC_NEXO_API || API_POR_DEFECTO).replace(/\/+$/, "");
  } catch {
    return API_POR_DEFECTO;
  }
}

export type MisionGraphql = {
  nombre: string;
  lugar: { nombre: string };
  heroes: { id: number; nombre: string; rol: string }[];
};
export type AsignacionGraphql = { id: number; equipoId: number; misionId: number };

const CONSULTA_MISION = `query Mision($id: Int!) {
  mision(id: $id) { nombre lugar { nombre } heroes { id nombre rol } }
}`;

const MUTACION_ASIGNAR = `mutation Asignar($input: AsignarInput!) {
  asignarEquipo(input: $input) { id equipoId misionId }
}`;

// GraphQL puede responder HTTP 200 con `errors`: eso también es un fallo y se rechaza
// con el mensaje recibido. HTTP fallido lleva status; un fallo de red se propaga.
async function graphql<T>(query: string, variables: Record<string, unknown>, token?: string): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const respuesta = await fetch(`${base()}/graphql`, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });
  let cuerpo: { data?: T; errors?: { message?: string }[]; error?: { mensaje?: string } } = {};
  try {
    cuerpo = await respuesta.json();
  } catch {
    // Sin JSON: se decide solo con el status.
  }
  if (!respuesta.ok) {
    const mensaje =
      cuerpo.errors?.[0]?.message ?? cuerpo.error?.mensaje ?? `Error ${respuesta.status} en GraphQL`;
    throw Object.assign(new Error(mensaje), { status: respuesta.status });
  }
  if (cuerpo.errors?.length) {
    throw new Error(cuerpo.errors.map(e => e.message ?? "Error de GraphQL").join("; "));
  }
  if (!cuerpo.data) throw new Error("Respuesta inválida");
  return cuerpo.data;
}

export async function consultarMision(id: number): Promise<MisionGraphql> {
  const data = await graphql<{ mision: MisionGraphql | null }>(CONSULTA_MISION, { id });
  if (!data.mision) throw Object.assign(new Error("Misión inexistente"), { status: 404 });
  return data.mision;
}

export async function asignarEquipo(
  token: string,
  input: { equipoId: number; misionId: number },
): Promise<AsignacionGraphql> {
  const data = await graphql<{ asignarEquipo: AsignacionGraphql }>(MUTACION_ASIGNAR, { input }, token);
  return data.asignarEquipo;
}
