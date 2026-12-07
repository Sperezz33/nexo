import { useEffect, useState } from "react";
import { useSignals } from "@preact/signals-react/runtime";
import { crearPresupuesto } from "./presupuesto";

type Heroe = { id: number; nombre: string; rol: string; coste: number };

const API = import.meta.env.VITE_NEXO_API ?? "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";
const LIMITE = 100;

// Un presupuesto por módulo: el signal vive fuera de React y cualquier componente que
// lo lea con useSignals se actualiza al cambiar, sin Provider ni useEffect de sincronía.
const presupuesto = crearPresupuesto(LIMITE);

function Saldo() {
  useSignals();
  const disponible = presupuesto.disponible.value;
  return (
    <p role="status" className={disponible < 0 ? "excedido" : undefined}>
      Disponible: <strong>{disponible}</strong> de {LIMITE} créditos
      {disponible < 0 && " · presupuesto excedido"}
    </p>
  );
}

function Reclutados() {
  useSignals();
  const costes = presupuesto.costes.value;
  if (costes.length === 0) return <p>Sin reclutas todavía.</p>;
  return (
    <ol>
      {costes.map((coste, indice) => (
        <li key={indice}>
          Recluta {indice + 1} · {coste} créditos{" "}
          <button type="button" onClick={() => presupuesto.retirar(indice)}>
            Retirar
          </button>
        </li>
      ))}
    </ol>
  );
}

export default function App() {
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const control = new AbortController();
    fetch(`${API}/catalogo`, { signal: control.signal })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(`Error ${r.status}`))))
      .then((datos: { heroes: Heroe[] }) => setHeroes(datos.heroes.slice(0, 8)))
      .catch((e: Error) => {
        if (e.name !== "AbortError") setError(e.message);
      });
    return () => control.abort();
  }, []);

  return (
    <main>
      <h1>Laboratorio de signals · presupuesto</h1>
      <Saldo />
      {error && <p role="alert">{error}</p>}
      <h2>Héroes</h2>
      <ul className="heroes">
        {heroes.map(heroe => (
          <li key={heroe.id}>
            {heroe.nombre} ({heroe.rol}) · {heroe.coste}{" "}
            <button type="button" onClick={() => presupuesto.añadir(heroe.coste)}>
              Reclutar
            </button>
          </li>
        ))}
      </ul>
      <h2>Reclutados</h2>
      <Reclutados />
    </main>
  );
}
