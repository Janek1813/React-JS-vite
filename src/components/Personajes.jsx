import { useContext, useEffect, useState } from "react";
import Contexto from "../assets/context/Contexto";

const Personajes = () => {
  const { usuario, cerrar_sesion } = useContext(Contexto);
  const [lista, setLista] = useState([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [verImagenes, setVerImagenes] = useState(false);
  const [seleccionado, setSeleccionado] = useState(null);
  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetch(`${API}personajes`, {
      headers: { Authorization: `Bearer ${usuario?.token}` }
    })
      .then((res) => {
        if (res.status === 401) {
          cerrar_sesion();
          throw new Error("Sesión expirada");
        }
        return res.json();
      })
      .then((datos) => setLista(Array.isArray(datos) ? datos : []))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, [API, usuario?.token]);

  useEffect(() => {
    const cerrarConEsc = (e) => e.key === "Escape" && setSeleccionado(null);
    window.addEventListener("keydown", cerrarConEsc);
    return () => window.removeEventListener("keydown", cerrarConEsc);
  }, []);

  const filtrados = lista.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.trim().toLowerCase())
  );

  const imagenDe = (p) => p.imagen || "/img/placeholder.svg";
  const alFallar = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = "/img/placeholder.svg";
  };

  return (
    <section>
      <div className="barra">
        <input
          type="search"
          className="buscador"
          placeholder="Buscar personaje por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <button className="btn-toggle" onClick={() => setVerImagenes(!verImagenes)}>
          {verImagenes ? "Ocultar imágenes" : "Ver imágenes"}
        </button>
      </div>

      {cargando && <p className="mensaje">Cargando personajes...</p>}
      {error && <p className="mensaje">{error}</p>}
      {!cargando && !error && (
        <p className="mensaje">{filtrados.length} personajes</p>
      )}
      {!cargando && !error && filtrados.length === 0 && (
        <p className="mensaje">No se encontró ningún personaje con ese nombre.</p>
      )}

      <div className="personajes-grid">
        {filtrados.map((p) => (
          <article
            key={p.id}
            className={`personaje-card ${verImagenes ? "" : "compacta"}`}
          >
            {verImagenes && (
              <img
                src={imagenDe(p)}
                alt={p.nombre}
                referrerPolicy="no-referrer"
                onError={alFallar}
              />
            )}
            <h3>{p.nombre}</h3>
            <span className={`faccion ${p.faccion.toLowerCase()}`}>{p.faccion}</span>
            <button className="btn-ver" onClick={() => setSeleccionado(p)}>
              Ver imagen
            </button>
          </article>
        ))}
      </div>

      {seleccionado && (
        <div className="visor" onClick={() => setSeleccionado(null)}>
          <div className="visor-caja" onClick={(e) => e.stopPropagation()}>
            <button className="visor-cerrar" onClick={() => setSeleccionado(null)}>
              ✕
            </button>
            <img
              src={imagenDe(seleccionado)}
              alt={seleccionado.nombre}
              referrerPolicy="no-referrer"
              onError={alFallar}
            />
            <h2>{seleccionado.nombre}</h2>
            <span className={`faccion ${seleccionado.faccion.toLowerCase()}`}>
              {seleccionado.faccion}
            </span>
          </div>
        </div>
      )}
    </section>
  );
};

export default Personajes;
