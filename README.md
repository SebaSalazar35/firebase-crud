# Firebase-crud — Registro de Estudiantes

Aplicación React + Firebase (Firestore) que implementa un **CRUD completo** para gestionar estudiantes, según la guía del curso **TI3V31 · Programación Front-End** (Unidad 3).

---

## Requisitos previos

- Node.js 18 o superior
- Cuenta de Google
- Proyecto Firebase creado en [console.firebase.google.com](https://console.firebase.google.com)

---

## Cómo ejecutar el proyecto

```bash
cd Firebase-crud
npm install
```

1. Copia `.env.example` a `.env`:
   ```bash
   copy .env.example .env
   ```
2. Edita `.env` con los valores de **tu** proyecto Firebase (consola → Configuración del proyecto → Tus apps → SDK).
3. Inicia el servidor:
   ```bash
   npm run dev
   ```
4. Abre `http://localhost:5173` en el navegador.

---

## Variables de entorno (apiKey sin exponer en el código)

Las credenciales de Firebase **no están hardcodeadas** en el repositorio. Se leen desde variables de entorno con el prefijo `VITE_` (requerido por Vite).

| Variable | Descripción |
|----------|-------------|
| `VITE_FIREBASE_API_KEY` | apiKey del proyecto |
| `VITE_FIREBASE_AUTH_DOMAIN` | authDomain |
| `VITE_FIREBASE_PROJECT_ID` | projectId |
| `VITE_FIREBASE_STORAGE_BUCKET` | storageBucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | messagingSenderId |
| `VITE_FIREBASE_APP_ID` | appId |

- El archivo `.env` está en `.gitignore` → **no se sube a Git**.
- `.env.example` sirve de plantilla sin valores reales.
- En `src/firebase.js` se usa `import.meta.env.VITE_FIREBASE_*` en lugar de escribir el apiKey directamente en el código.

---

## Documentación por puntos (lo solicitado por el profesor)

A continuación se detalla **qué se hizo** en cada etapa de la actividad, alineado con la presentación `react-firebase-crud.html`.

### Punto 1 — Crear proyecto en Firebase

**Qué se hizo:** Configuración del proyecto en la consola de Firebase (nombre sugerido: `registro-estudiantes`).

**En el código:** Los valores del proyecto se cargan desde `.env` y se usan en `src/firebase.js`.

---

### Punto 2 — Activar Firestore Database

**Qué se hizo:** Base de datos Firestore creada en modo de prueba, ubicación recomendada `southamerica-west1` (Santiago).

**En el código:** `getFirestore(app)` en `src/firebase.js` conecta la app con esa base de datos.

---

### Punto 3 — Registrar app web y obtener firebaseConfig

**Qué se hizo:** App web registrada en Firebase (ícono `</>`), se copió el objeto `firebaseConfig` a `.env`.

**En el código:** `src/firebase.js` arma el objeto de configuración leyendo las variables `VITE_FIREBASE_*`.

---

### Punto 4 — Crear proyecto React con Vite

**Qué se hizo:** Proyecto generado con:

```bash
npm create vite@latest Firebase-crud -- --template react
```

**Estructura resultante:**

```
Firebase-crud/
├── src/
│   ├── App.jsx        ← CRUD completo
│   ├── App.css        ← estilos
│   ├── firebase.js    ← conexión a Firebase
│   └── main.jsx
├── .env.example       ← plantilla de credenciales
├── .gitignore         ← excluye .env
├── package.json
└── vite.config.js
```

---

### Punto 5 — Instalar SDK de Firebase

**Qué se hizo:**

```bash
npm install firebase
```

**En el código:** Imports modulares en `App.jsx` y `firebase.js` (`addDoc`, `onSnapshot`, `updateDoc`, `deleteDoc`, etc.).

---

### Punto 6 — Conectar React con Firebase (`firebase.js`)

**Qué se hizo:** Archivo `src/firebase.js` que:

1. Importa `initializeApp` y `getFirestore`.
2. Lee la configuración desde variables de entorno (sin apiKey en el código fuente).
3. Inicializa Firebase y exporta `db` para toda la app.

---

### Punto 7 — CREATE (Crear)

**Qué se hizo:** Formulario controlado con campos `nombre` y `curso`. Función `guardar()` usa `addDoc` + `collection(db, "estudiantes")` para insertar documentos con `creadoEn: new Date()`.

**Archivo:** `src/App.jsx` — función `guardar()` (rama cuando `editandoId === null`).

---

### Punto 8 — READ (Leer en tiempo real)

**Qué se hizo:** Suscripción con `useEffect` + `onSnapshot` + `query` + `orderBy("creadoEn", "desc")`. La lista se actualiza sola cuando cambian los datos en Firestore.

**Archivo:** `src/App.jsx` — `useEffect` y render de `<ul className="lista">`.

---

### Punto 9 — UPDATE (Actualizar)

**Qué se hizo:** Botón ✏️ carga los datos al formulario (`editar`). `guardar()` detecta `editandoId` y usa `updateDoc(doc(db, "estudiantes", id), { nombre, curso })`.

**Archivo:** `src/App.jsx` — funciones `editar()` y rama UPDATE de `guardar()`.

---

### Punto 10 — DELETE (Eliminar)

**Qué se hizo:** Botón 🗑️ llama a `eliminar(id)` con `confirm()` y `deleteDoc(doc(db, "estudiantes", id))`. La lista se actualiza automáticamente vía `onSnapshot`.

**Archivo:** `src/App.jsx` — función `eliminar()`.

---

### Punto 11 — Estilos (CSS)

**Qué se hizo:** Estilos en `src/App.css` para formulario, lista y botones, según la guía del curso.

---

### Punto 12 — Desafíos Nivel 1 · Calentamiento

Desafíos del slide 30 de la guía del curso. Todos implementados en `src/App.jsx`.

#### 12.1 Campo `email`

**Paso realizado:**
1. Se agregó el estado `email` con `useState("")`.
2. Se añadió un `<input type="email">` al formulario.
3. En `guardar()`, el email se incluye en `addDoc` (CREATE) y en `updateDoc` (UPDATE).
4. En `editar()`, se carga `est.email` al formulario.

**Observación:** El email es opcional; si el estudiante no tiene uno, el campo queda vacío y no se muestra en la lista. Los registros antiguos sin email siguen funcionando gracias a `est.email || ""`.

---

#### 12.2 Contador de estudiantes

**Paso realizado:**
1. Se muestra `estudiantes.length` bajo el título.
2. Si hay búsqueda activa, también se indica cuántos resultados coinciden.

**Observación:** El contador usa el array completo de Firestore, no el filtrado. Así el total real siempre es visible aunque se esté buscando.

---

#### 12.3 Botón "Cancelar" en modo edición

**Paso realizado:**
1. Se creó la función `limpiarFormulario()` que resetea `editandoId`, `nombre`, `email` y `curso`.
2. El botón Cancelar solo aparece cuando `editandoId` tiene valor (modo edición).
3. Al presionarlo, se sale del modo edición sin guardar cambios en Firestore.

**Observación:** Reutilizar `limpiarFormulario()` después de guardar evita duplicar lógica de reseteo.

---

### Punto 13 — Desafíos Nivel 2 · Con ganas

#### 13.1 `<select>` para el curso

**Paso realizado:**
1. Se definió el array constante `CURSOS` con opciones predefinidas.
2. Se reemplazó el `<input>` de curso por un `<select>` controlado.
3. El estado `curso` inicia en `CURSOS[0]` y se actualiza con `onChange`.

**Observación:** Un select evita errores de tipeo y unifica los nombres de curso. Si un registro antiguo tiene un curso que no está en la lista, `editar()` usa `est.curso || CURSOS[0]` como respaldo.

---

#### 13.2 Buscador por nombre

**Paso realizado:**
1. Se agregó el estado `busqueda`.
2. Se creó `estudiantesFiltrados` filtrando con `.filter()` y `.includes()` (sin consultar Firestore).
3. Se añadió un `<input type="search">` sobre la lista.
4. La lista renderiza `estudiantesFiltrados` en lugar de `estudiantes`.

**Observación:** Filtrar en React es más rápido para pocos registros y no genera lecturas extra en Firestore. La búsqueda no distingue mayúsculas/minúsculas gracias a `.toLowerCase()`.

---

#### 13.3 Fecha de creación formateada

**Paso realizado:**
1. Se creó la función `formatearFecha(creadoEn)` en `App.jsx`.
2. Maneja timestamps de Firestore (`creadoEn.toDate()`) y fechas JavaScript (`new Date()`).
3. Usa `toLocaleDateString("es-CL", …)` para mostrar día, mes, año, hora y minuto.
4. Cada ítem de la lista muestra la fecha bajo el nombre y curso.

**Observación:** Firestore guarda `creadoEn` como `Timestamp`, no como `Date` de JavaScript. Por eso se usa `creadoEn?.toDate()` antes de formatear.

---

### Punto 14 — Desafíos Nivel 3 · Modo jefe

#### 14.1 Estado `cargando`

**Paso realizado:**
1. Se agregó `const [cargando, setCargando] = useState(true)`.
2. En el callback exitoso de `onSnapshot`, se llama `setCargando(false)`.
3. Mientras `cargando` es `true`, se muestra el mensaje "Cargando…" en lugar de la lista.

**Observación:** `onSnapshot` puede tardar unos milisegundos en el primer snapshot. El estado `cargando` evita que el usuario vea una lista vacía y piense que no hay datos.

---

#### 14.2 Manejo de errores con `try/catch`

**Paso realizado:**
1. `onSnapshot` recibe un segundo callback de error que actualiza `setError(...)`.
2. `guardar()` y `confirmarEliminar()` envuelven las operaciones en `try/catch`.
3. Los errores se muestran en un banner rojo (`.error-msg`) visible para el usuario.
4. Validación local: si el nombre está vacío, se muestra "El nombre es obligatorio." sin llamar a Firestore.

**Observación:** Separar errores de red/Firestore de errores de validación ayuda al usuario a saber si el problema es suyo (campo vacío) o del servidor (permisos, conexión).

---

#### 14.3 Modal de confirmación (reemplaza `confirm()`)

**Paso realizado:**
1. Se agregó el estado `modalEliminar` (guarda el `id` a eliminar o `null`).
2. El botón 🗑️ hace `setModalEliminar(est.id)` en lugar de `confirm()`.
3. Se renderiza un modal con overlay, mensaje y dos botones: "No, conservar" y "Sí, eliminar".
4. `confirmarEliminar()` ejecuta `deleteDoc` solo si el usuario confirma.
5. Clic fuera del modal o en "No, conservar" cierra sin borrar.

**Observación:** Un modal en React es más personalizable que `window.confirm()` y encaja mejor con el diseño de la app. El overlay con `stopPropagation()` evita cerrar accidentalmente al hacer clic dentro del cuadro.

**Archivos CSS:** Estilos del modal en `src/App.css` (`.modal-overlay`, `.modal`, `.btn-eliminar`).

---

## Resumen de desafíos implementados

| Nivel | Desafío | Estado | Archivo |
|-------|---------|--------|---------|
| 1 | Campo `email` | ✅ | `App.jsx` |
| 1 | Contador `estudiantes.length` | ✅ | `App.jsx` |
| 1 | Botón Cancelar | ✅ | `App.jsx` |
| 2 | `<select>` de cursos | ✅ | `App.jsx` |
| 2 | Buscador por nombre | ✅ | `App.jsx` |
| 2 | Fecha formateada | ✅ | `App.jsx` |
| 3 | Estado `cargando` | ✅ | `App.jsx` |
| 3 | `try/catch` + mensaje de error | ✅ | `App.jsx` |
| 3 | Modal de eliminación | ✅ | `App.jsx`, `App.css` |

---

## Operaciones CRUD — resumen

| Operación | Función Firebase | ¿Necesita ID? |
|-----------|------------------|---------------|
| **CREATE** | `addDoc(collection(db, "estudiantes"), datos)` | No (Firestore lo genera) |
| **READ** | `onSnapshot(query, callback)` | No |
| **UPDATE** | `updateDoc(doc(db, "estudiantes", id), cambios)` | Sí |
| **DELETE** | `deleteDoc(doc(db, "estudiantes", id))` | Sí |

---

## Cómo probar

### CRUD básico
1. Agregar 3 estudiantes → deben aparecer al instante en la lista.
2. Verificar en Firebase Console → Firestore que existen en la colección `estudiantes`.
3. Editar uno con ✏️ y presionar **Actualizar**.
4. Eliminar uno con 🗑️ (aparece el modal de confirmación).
5. Recargar la página → los datos persisten en la nube.
6. Abrir dos pestañas: agregar en una y ver el cambio en la otra (tiempo real).

### Desafíos extra
7. **Email:** agregar un estudiante con correo y verificar que se muestra en la lista.
8. **Select:** elegir curso desde el desplegable; al editar, el curso correcto debe quedar seleccionado.
9. **Buscador:** escribir parte del nombre y comprobar que la lista se filtra sin recargar.
10. **Fecha:** cada registro debe mostrar la fecha de creación en formato chileno.
11. **Cargando:** al recargar la página, debe verse brevemente "Cargando…".
12. **Errores:** dejar el nombre vacío y presionar Agregar → debe aparecer el mensaje de error.
13. **Modal:** al eliminar, el modal debe pedir confirmación; "No, conservar" no borra el registro.

---

## Errores comunes

| Error | Solución |
|-------|----------|
| `Missing or insufficient permissions` | Revisar reglas de Firestore (modo prueba expirado o restrictivo). |
| `auth/invalid-api-key` | Revisar valores en `.env`; reiniciar `npm run dev` tras editar `.env`. |
| Lista vacía sin errores | Verificar que la colección se llame exactamente `estudiantes`. |
| Error de índice al ordenar | Todos los documentos deben tener el campo `creadoEn`. |

---

## Seguridad

- El **modo prueba** de Firestore permite lectura/escritura pública por tiempo limitado. Es válido para aprendizaje, no para producción.
- El `apiKey` en apps cliente no es secreto por diseño de Firebase; la protección real viene de las **reglas de Firestore** y, en producción, de **Firebase Auth**.

---

## Autor

Actividad Semana 6 — INACAP · Programación Front-End · TI3V31
