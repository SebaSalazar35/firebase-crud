import { useState, useEffect } from "react";
import { db, firebaseReady, firebaseConfigError } from "./firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
} from "firebase/firestore";
import "./App.css";

const CURSOS = [
  "HTML/CSS",
  "JavaScript",
  "React Avanzado",
  "Firebase Nivel 2",
  "Programación Front-End",
];

const CURSO_COLORES = {
  "HTML/CSS": "#f97316",
  JavaScript: "#eab308",
  "React Avanzado": "#61dafb",
  "Firebase Nivel 2": "#ffca28",
  "Programación Front-End": "#a78bfa",
};

function formatearFecha(creadoEn) {
  if (!creadoEn) return "Sin fecha";
  const fecha = creadoEn?.toDate ? creadoEn.toDate() : new Date(creadoEn);
  return fecha.toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function iniciales(nombre) {
  return nombre
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

function App() {
  const [estudiantes, setEstudiantes] = useState([]);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [curso, setCurso] = useState(CURSOS[0]);
  const [editandoId, setEditandoId] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [modalEliminar, setModalEliminar] = useState(null);

  useEffect(() => {
    if (!firebaseReady || !db) return;

    const q = query(
      collection(db, "estudiantes"),
      orderBy("creadoEn", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const datos = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setEstudiantes(datos);
        setCargando(false);
        setError("");
      },
      (err) => {
        setCargando(false);
        setError(err.message || "Error al cargar los estudiantes.");
      }
    );

    return () => unsubscribe();
  }, []);

  const limpiarFormulario = () => {
    setEditandoId(null);
    setNombre("");
    setEmail("");
    setCurso(CURSOS[0]);
  };

  const guardar = async () => {
    if (!firebaseReady || !db) return;
    if (nombre.trim() === "") {
      setError("El nombre es obligatorio.");
      return;
    }

    try {
      setError("");
      if (editandoId === null) {
        await addDoc(collection(db, "estudiantes"), {
          nombre: nombre.trim(),
          email: email.trim(),
          curso,
          creadoEn: new Date(),
        });
      } else {
        await updateDoc(doc(db, "estudiantes", editandoId), {
          nombre: nombre.trim(),
          email: email.trim(),
          curso,
        });
        setEditandoId(null);
      }
      limpiarFormulario();
    } catch (err) {
      setError(err.message || "No se pudo guardar el estudiante.");
    }
  };

  const editar = (est) => {
    setError("");
    setEditandoId(est.id);
    setNombre(est.nombre);
    setEmail(est.email || "");
    setCurso(est.curso || CURSOS[0]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmarEliminar = async () => {
    if (!firebaseReady || !db || !modalEliminar) return;

    try {
      setError("");
      await deleteDoc(doc(db, "estudiantes", modalEliminar));
      setModalEliminar(null);
    } catch (err) {
      setError(err.message || "No se pudo eliminar el estudiante.");
      setModalEliminar(null);
    }
  };

  const estudiantesFiltrados = estudiantes.filter((est) =>
    est.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const estudianteAEliminar = estudiantes.find((e) => e.id === modalEliminar);

  return (
    <div className="app">
      <div className="app-bg" aria-hidden="true" />

      <header className="header">
        <div className="header-badges">
          <span className="chip chip-react">React</span>
          <span className="chip chip-firebase">Firebase</span>
        </div>
        <h1>Registro de Estudiantes</h1>
        <p className="header-sub">
          CRUD en tiempo real con Firestore
        </p>
      </header>

      <main className="contenedor">
        {!firebaseReady && (
          <div className="config-aviso">
            <div className="config-aviso-icon">!</div>
            <div>
              <h2>Firebase no configurado</h2>
              <p>{firebaseConfigError}</p>
              <ol>
                <li>Ve a <strong>console.firebase.google.com</strong></li>
                <li>Configuración → Tus apps → SDK</li>
                <li>Copia <code>firebaseConfig</code> al archivo <code>.env</code></li>
                <li>Reinicia con <code>npm run dev</code></li>
              </ol>
            </div>
          </div>
        )}

        <div className="stats">
          <div className="stat-card">
            <span className="stat-label">Total</span>
            <span className="stat-value">{estudiantes.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Cursos</span>
            <span className="stat-value">
              {new Set(estudiantes.map((e) => e.curso)).size}
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Resultados</span>
            <span className="stat-value">{estudiantesFiltrados.length}</span>
          </div>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span className="alert-icon">✕</span>
            {error}
          </div>
        )}

        <section className="panel">
          <div className="panel-head">
            <h2>{editandoId ? "Editar estudiante" : "Nuevo estudiante"}</h2>
            {editandoId && (
              <span className="modo-edicion">Modo edición</span>
            )}
          </div>

          <div className="form-grid">
            <label className="field">
              <span>Nombre</span>
              <input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: María Pérez"
              />
            </label>
            <label className="field">
              <span>Correo</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maria@inacap.cl"
              />
            </label>
            <label className="field field-full">
              <span>Curso</span>
              <select value={curso} onChange={(e) => setCurso(e.target.value)}>
                {CURSOS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" onClick={guardar}>
              {editandoId ? "Guardar cambios" : "Agregar estudiante"}
            </button>
            {editandoId && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={limpiarFormulario}
              >
                Cancelar
              </button>
            )}
          </div>
        </section>

        <section className="panel lista-panel">
          <div className="panel-head">
            <h2>Lista de estudiantes</h2>
            <div className="buscador-wrap">
              <span className="buscador-icon" aria-hidden="true">⌕</span>
              <input
                type="search"
                className="buscador"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre..."
              />
            </div>
          </div>

          {cargando ? (
            <div className="estado estado-carga">
              <div className="spinner" />
              <p>Cargando estudiantes…</p>
            </div>
          ) : estudiantesFiltrados.length === 0 ? (
            <div className="estado estado-vacio">
              <div className="estado-icon">📋</div>
              <p>
                {busqueda
                  ? "No hay coincidencias con tu búsqueda."
                  : "Aún no hay estudiantes. Agrega el primero arriba."}
              </p>
            </div>
          ) : (
            <ul className="lista">
              {estudiantesFiltrados.map((est) => (
                <li key={est.id} className="tarjeta">
                  <div
                    className="avatar"
                    style={{
                      background: `${CURSO_COLORES[est.curso] || "#64748b"}22`,
                      color: CURSO_COLORES[est.curso] || "#94a3b8",
                      borderColor: `${CURSO_COLORES[est.curso] || "#64748b"}55`,
                    }}
                  >
                    {iniciales(est.nombre)}
                  </div>

                  <div className="info-estudiante">
                    <div className="info-top">
                      <strong>{est.nombre}</strong>
                      <span
                        className="badge-curso"
                        style={{
                          color: CURSO_COLORES[est.curso] || "#94a3b8",
                          borderColor: `${CURSO_COLORES[est.curso] || "#64748b"}44`,
                          background: `${CURSO_COLORES[est.curso] || "#64748b"}18`,
                        }}
                      >
                        {est.curso}
                      </span>
                    </div>
                    {est.email && (
                      <span className="email">{est.email}</span>
                    )}
                    <span className="fecha">{formatearFecha(est.creadoEn)}</span>
                  </div>

                  <div className="acciones">
                    <button
                      className="btn-icon btn-editar"
                      onClick={() => editar(est)}
                      title="Editar"
                    >
                      Editar
                    </button>
                    <button
                      className="btn-icon btn-eliminar"
                      onClick={() => setModalEliminar(est.id)}
                      title="Eliminar"
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="footer">
        <span>TI3V31 · Programación Front-End</span>
        <span className="footer-live">
          <span className="live-dot" /> Tiempo real
        </span>
      </footer>

      {modalEliminar && (
        <div
          className="modal-overlay"
          onClick={() => setModalEliminar(null)}
          role="presentation"
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-labelledby="modal-titulo"
          >
            <div className="modal-icon">🗑</div>
            <h2 id="modal-titulo">¿Eliminar estudiante?</h2>
            <p>
              {estudianteAEliminar
                ? `Se eliminará a ${estudianteAEliminar.nombre} de forma permanente.`
                : "Esta acción no se puede deshacer."}
            </p>
            <div className="modal-acciones">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setModalEliminar(null)}
              >
                Conservar
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={confirmarEliminar}
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
