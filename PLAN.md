# PLAN — JSON Store (app local para guardar JSONs)

> **Documento de construcción para IA implementadora.**
> El objetivo de este documento es que una IA con capacidades básicas pueda construir la aplicación completa sin tomar decisiones de diseño. Sigue las instrucciones **en orden y literalmente**. No inventes librerías, no agregues dependencias extra, no cambies nombres de archivos ni claves de `localStorage`.

---

## 1. Qué se va a construir

**JSON Store**: una app web local (sin backend) para guardar bloques de JSON organizados en agrupaciones, pensada para reutilizarlos como *body* en Postman.

- La **vista principal** muestra una lista de **agrupaciones** (ej.: "Factura 0001", "Login", "Clientes"...).
- Cada agrupación tiene un **encabezado dinámico**: una lista de pares clave/valor que el usuario define libremente (ej.: `endpoint`, `ambiente`, `token`). Esto permite usar la app para cualquier caso de prueba, no solo facturas.
- Dentro de cada agrupación se guardan **varios JSONs**, cada uno con su **título** (ej.: "Crear factura", "Anular factura").
- Al seleccionar un JSON se **visualiza formateado** y se puede **copiar al portapapeles** con un botón, para pegarlo en Postman (Body → raw → JSON).
- Todo se persiste en **localStorage**. No hay backend, no hay usuarios, no hay red.

### Alcance (esto SÍ se hace)

1. CRUD de agrupaciones (crear, renombrar, eliminar, abrir).
2. Encabezado dinámico por agrupación: añadir / editar / quitar campos clave-valor.
3. CRUD de JSONs dentro de una agrupación (crear, editar, eliminar, ver).
4. Validación de JSON al guardar (solo se guardan JSON válidos, formateados).
5. Botón "Copiar" en la vista del JSON y también directo en la lista del grupo.
6. Persistencia automática en localStorage en cada cambio.

### Fuera de alcance (esto NO se hace)

- No hay backend, login, ni peticiones HTTP.
- No hay búsqueda ni filtros.
- No hay exportar/importar archivos.
- No hay resaltado de sintaxis ni librerías de iconos (usar emojis simples: 📋 ✏️ 🗑️).
- No hay drag & drop, ni ordenación, ni modo oscuro.

---

## 2. Stack tecnológico (exacto)

| Herramienta | Versión/Comando | Notas |
|---|---|---|
| Vite + React | `npm create vite@latest jsonstore -- --template react` | Plantilla **JavaScript** (NO TypeScript) |
| React | la que traiga la plantilla (18 o 19) | No instalar otra |
| Tailwind CSS | **v4** con `@tailwindcss/vite` | Ver configuración exacta abajo |
| Router | **ninguno** | La navegación se hace con un estado simple de "página actual" |
| Otras librerías | **ninguna** | Ni axios, ni uuid, ni lodash, ni iconos |

**Reglas del código:**

- Todo en **JavaScript (JSX)**, sin TypeScript.
- Componentes funcionales con `useState` / `useEffect` solamente. Sin Context, sin Redux, sin custom hooks propios.
- Todo el texto visible de la interfaz (labels, botones, mensajes) en **español**.
- IDs únicos con `crypto.randomUUID()` (con fallback, ver §6).
- Fechas con `new Date().toLocaleString('es')`.

---

## 3. Modelo de datos

Todo el estado de la app es **un solo objeto** guardado en la clave de localStorage:

- **Clave de localStorage:** `jsonstore.v1`
- Se guarda SIEMPRE el objeto completo con `JSON.stringify`.

### Estructura exacta

```json
{
  "groups": [
    {
      "id": "uuid",
      "name": "Factura 0001",
      "createdAt": "30/11/2026, 10:00:00",
      "headerFields": [
        { "id": "uuid", "key": "endpoint", "value": "https://api.miempresa.com/facturas" },
        { "id": "uuid", "key": "ambiente", "value": "produccion" }
      ],
      "items": [
        {
          "id": "uuid",
          "title": "Crear factura",
          "content": "{\n  \"numero\": \"0001\"\n}",
          "createdAt": "30/11/2026, 10:05:00",
          "updatedAt": "30/11/2026, 10:05:00"
        }
      ]
    }
  ]
}
```

### Reglas del modelo

- `groups` es un array (empieza vacío `[]`).
- `headerFields` es un array de pares `{ id, key, value }` (empieza vacío). El usuario define las claves que quiera.
- `items` es un array de JSONs guardados `{ id, title, content, createdAt, updatedAt }` (empieza vacío).
- `content` **siempre** se guarda como texto JSON formateado con 2 espacios (`JSON.stringify(obj, null, 2)`).
- Los campos del encabezado son **informativos** (se muestran en pantalla, NO se mezclan con el contenido de los JSONs).
- Se permiten nombres de agrupaciones y títulos duplicados (los IDs son los que hacen único a cada elemento).

---

## 4. Estructura de archivos exacta

```
jsonstore/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── lib/
    │   └── storage.js        ← TODO el acceso a localStorage + utilidades
    └── components/
        ├── GroupsView.jsx     ← Pantalla 1: lista de agrupaciones
        ├── GroupCard.jsx      ← Tarjeta de una agrupación en la lista
        ├── GroupDetail.jsx    ← Pantalla 2: una agrupación (encabezado + JSONs)
        ├── HeaderFields.jsx   ← Encabezado dinámico (dentro de GroupDetail)
        ├── JsonItemCard.jsx   ← Fila de un JSON en la lista del grupo
        ├── JsonItemView.jsx   ← Pantalla 3: ver un JSON + copiar
        └── JsonItemForm.jsx   ← Pantalla 4: crear/editar un JSON
```

No crear archivos adicionales. No crear carpeta `pages/`. No crear tests.

---

## 5. Navegación (sin router)

En `App.jsx` se mantiene un estado:

```jsx
const [view, setView] = useState({ page: 'groups', groupId: null, itemId: null });
```

`page` puede ser: `'groups'` | `'group'` | `'item'` | `'itemForm'`.

- `'groups'` → lista de agrupaciones (`groupId` y `itemId` son `null`).
- `'group'` → detalle de la agrupación con `groupId` (y `itemId: null`, o el `itemId` que se está editando).
- `'item'` → ver el JSON con `groupId` + `itemId`.
- `'itemForm'` → crear/editar un JSON: `groupId` + (`itemId` existente o `null` si es nuevo).

Funciones de navegación (pásalas por props):

| Función | Hace |
|---|---|
| `goGroups()` | `setView({ page: 'groups', groupId: null, itemId: null })` |
| `openGroup(id)` | `setView({ page: 'group', groupId: id, itemId: null })` |
| `openItem(groupId, itemId)` | `setView({ page: 'item', groupId, itemId })` |
| `openItemForm(groupId, itemId)` | `setView({ page: 'itemForm', groupId, itemId })` (`itemId: null` = nuevo) |

El "render" de `App.jsx` es un `switch`/`if` sobre `view.page`. Si un `groupId` o `itemId` no existe en los datos, vuelve automáticamente a `'groups'`.

**Al recargar la página (F5) siempre se vuelve a la pantalla principal** (`groups`). Eso es correcto y aceptado: los datos no se pierden porque están en localStorage; la vista actual no se persiste.

---

## 6. Archivo `src/lib/storage.js` (copiar tal cual)

Este archivo es la única puerta a localStorage y contiene las utilidades críticas. Escríbelo exactamente así:

```js
const STORAGE_KEY = 'jsonstore.v1';

/** Carga el estado completo. Si no hay nada guardado o está corrupto, devuelve estado vacío. */
export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { groups: [] };
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.groups)) return { groups: [] };
    return parsed;
  } catch {
    return { groups: [] };
  }
}

/** Guarda el estado completo. Devuelve { ok: true } o { ok: false }. */
export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

/** ID único con fallback para navegadores viejos. */
export function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
}

/** Valida el texto como JSON. Si es válido, devuelve también el texto formateado. */
export function validateJson(text) {
  try {
    const parsed = JSON.parse(text);
    return { valid: true, formatted: JSON.stringify(parsed, null, 2) };
  } catch (e) {
    return { valid: false, error: e.message };
  }
}

/** Copia texto al portapapeles con fallback. Devuelve true/false. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

/** Fecha local legible, ej: "30/11/2026, 10:05:00" */
export function now() {
  return new Date().toLocaleString('es');
}
```

---

## 7. Configuración inicial exacta

### Paso de instalación (comandos en orden)

```bash
npm create vite@latest jsonstore -- --template react
cd jsonstore
npm install
npm install tailwindcss @tailwindcss/vite
```

### `vite.config.js` (contenido completo)

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

### `src/index.css` (contenido completo — reemplaza todo lo que traiga la plantilla)

```css
@import "tailwindcss";
```

### `src/main.jsx` (contenido completo)

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

### Limpieza de la plantilla

- Borrar `src/App.css` y su `import` (el estilo es solo Tailwind).
- Borrar todo el contenido demo de `App.jsx` (logo, contadores, etc.).
- En `index.html`, poner `<title>JSON Store</title>`.

**Verificación:** correr `npm run dev`, abrir la página y confirmar que carga sin errores y sin estilos rotos antes de continuar.

---

## 8. Estilo (tokens Tailwind fijos)

Usa exactamente estas clases para mantener una UI consistente. No inventes otras paletas.

| Elemento | Clases |
|---|---|
| Fondo de página | `bg-slate-100 min-h-screen` |
| Contenedor | `max-w-4xl mx-auto p-4` |
| Tarjeta / panel | `bg-white rounded-xl border border-slate-200 shadow-sm p-4` |
| Título principal (h1) | `text-2xl font-bold text-slate-900` |
| Título secundario (h2) | `text-lg font-semibold text-slate-800` |
| Texto suave / metadatos | `text-sm text-slate-500` |
| Botón primario | `bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700` |
| Botón secundario | `bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50` |
| Botón peligroso (texto) | `text-red-600 hover:bg-red-50 rounded-lg px-3 py-2 text-sm` |
| Input de una línea | `border border-slate-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500` |
| Textarea de JSON | igual que input + `font-mono text-sm min-h-[200px]` |
| Bloque `<pre>` del JSON | `bg-slate-900 text-slate-100 rounded-lg p-4 text-xs font-mono overflow-auto max-h-[65vh] whitespace-pre` |
| Mensaje de error | `text-red-600 text-sm mt-2` |
| Mensaje de vacío | `text-center text-slate-500 py-12` dentro de una tarjeta |

---

## 9. Especificación de pantallas y componentes

### Pantalla 1 — `GroupsView.jsx` (vista principal)

```
┌───────────────────────────────────────────────────────┐
│  JSON Store                          [ + Nueva agrupación ] │
├───────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────┐  │
│  │ Factura 0001                        3 JSONs     │  │
│  │ endpoint: https://api…  ·  ambiente: prod       │  │
│  │                              [Abrir] [🗑️]      │  │
│  └─────────────────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────┐  │
│  │ Factura 0002 …                                  │  │
└───────────────────────────────────────────────────────┘
```

**Props:** `{ data, onCreateGroup, onOpenGroup, onDeleteGroup }`.

**Comportamiento:**

- Título "JSON Store" + botón primario "**+ Nueva agrupación**".
- Al pulsar el botón aparece un **formulario inline** (no modal): un input "Nombre de la agrupación" + botones "Crear" y "Cancelar". Al crear: `onCreateGroup(nombre)` y se limpia/oculta el formulario. Si el nombre está vacío, no crear.
- Lista de `GroupCard` (ver abajo).
- Estado vacío (`data.groups.length === 0`): tarjeta con mensaje "Aún no hay agrupaciones. Crea la primera para empezar a guardar tus JSONs." + el mismo botón de crear.
- Bajo cada tarjeta no se muestran los campos del encabezado completos, solo un resumen: los primeros 2 campos como `clave: valor` separados por `·`, o "Sin campos en el encabezado".

### `GroupCard.jsx` — tarjeta de agrupación

**Props:** `{ group, onOpen, onDelete }`.

- Nombre en negrita + badge con la cantidad: `X JSONs` (donde X = `group.items.length`).
- Resumen de encabezado (2 primeros campos).
- Botón secundario "**Abrir**" → `onOpen(group.id)`.
- Botón "🗑️" (peligroso) → `window.confirm('¿Eliminar la agrupación "' + group.name + '" y todos sus JSONs?')` y solo si acepta → `onDelete(group.id)`.

### Pantalla 2 — `GroupDetail.jsx`

```
← Volver        Factura 0001 ✏️              [🗑️ Eliminar grupo]
───────────────────────────────────────────────────────
ENCABEZADO (datos del caso)                    ← HeaderFields
  endpoint   https://api.miempresa.com/…   [x]
  ambiente   produccion                  [x]
  [clave____] [valor____] [+ Añadir campo]
───────────────────────────────────────────────────────
JSONs GUARDADOS (3)                  [ + Añadir JSON ]
  ┌─────────────────────────────────────────────┐
  │ 📄 Crear factura              30/11, 10:05   │
  │        [Ver] [📋 Copiar] [✏️ Editar] [🗑️]    │
  └─────────────────────────────────────────────┘
```

**Props:** `{ group, onBack, onRenameGroup, onDeleteGroup, onAddField, onRemoveField, onUpdateField, onNewItem, onOpenItem, onEditItem, onCopyItem, onDeleteItem }`.

**Comportamiento:**

- Barra superior: botón secundario "**← Volver**" (`onBack`), nombre del grupo, botón "✏️" que convierte el nombre en un input inline para renombrar (Enter o botón "Guardar" → `onRenameGroup(id, nuevoNombre)`; vacío no guarda), y botón peligroso "**🗑️ Eliminar grupo**" con `window.confirm` igual que en la tarjeta.
- Sección **HeaderFields** (ver abajo).
- Sección JSONs: título "JSONs guardados (X)" + botón primario "**+ Añadir JSON**" → `onNewItem(group.id)` (abre el formulario con `itemId: null`).
- Lista de `JsonItemCard`. Si no hay items: mensaje suave "Esta agrupación aún no tiene JSONs.".
- **Importante:** al hacer click en "📋 Copiar" de una fila, se copia directamente el `content` del JSON y el botón muestra "✅ ¡Copiado!" durante 2 segundos (`setTimeout`).

### `HeaderFields.jsx` — encabezado dinámico

**Props:** `{ fields, onAdd, onRemove, onUpdate }`.

**Comportamiento:**

- Título pequeño: "Encabezado" + hint: "Campos informativos del caso (clave/valor). Define los que necesites."
- Cada campo se muestra en una fila: `key` en seminegrita, `value` al lado, y una "x" para eliminar (`onRemove(field.id)`).
- Los `key` y `value` son **editables en línea** (inputs que al cambiar llaman `onUpdate(field.id, { key, value })`).
- Debajo, formulario inline de nuevo campo: dos inputs "Clave" y "Valor" + botón secundario "**+ Añadir campo**". Solo añade si ambos tienen texto no vacío; después limpia los dos inputs.
- Si no hay campos: texto suave "Sin campos todavía."

### `JsonItemCard.jsx` — fila de un JSON

**Props:** `{ item, onOpen, onCopy, onEdit, onDelete }`.

- Emoji 📄 + título del JSON + fecha `updatedAt` en texto suave.
- Botones: "**Ver**" (secundario), "**📋 Copiar**", "**✏️ Editar**", "**🗑️**" (peligroso, con `window.confirm('¿Eliminar este JSON?')`).

### Pantalla 3 — `JsonItemView.jsx`

**Props:** `{ group, item, onBack, onEdit, onCopy }`.

```
← Volver a la agrupación
📄 Crear factura                        [ ✏️ Editar ] [ 📋 Copiar JSON ]
┌────────────────────────────────────────────┐
│ {                                          │
│   "numero": "0001",                        │  ← <pre> oscuro con scroll
│   "cliente": "ACME"                         │
│ }                                          │
└────────────────────────────────────────────┘
```

- Botón secundario "**← Volver a la agrupación**".
- Título del JSON (con 📄) + botones "**✏️ Editar**" y "**📋 Copiar JSON**".
- El `content` se muestra tal cual (ya está formateado porque se formatea al guardar) dentro del `<pre>` con las clases del §8.
- Al copiar: el texto del botón cambia a "**✅ ¡Copiado!**" por 2 segundos. Si `copyText` devuelve `false`: `window.alert('No se pudo copiar automáticamente. Selecciona el texto manualmente.')`.
- Debajo del `<pre>`, texto suave de ayuda: "Pégalo en Postman: Body → raw → JSON."

### Pantalla 4 — `JsonItemForm.jsx` (crear y editar)

**Props:** `{ group, item, onSave, onCancel }` — `item` es `null` cuando se crea nuevo.

**Comportamiento:**

- Estado local: `title` (string) y `content` (string), inicializados con el item existente o con `''` y `'{}'`.
- Inputs: "Título del JSON" (input de una línea) y "Contenido (JSON)" (textarea grande `font-mono`, `min-h-[200px]`).
- Botones: primario "**💾 Guardar**" y secundario "**Cancelar**".
- Al pulsar Guardar:
  1. Si `title` está vacío → error: "El título es obligatorio." (mensaje rojo bajo el título, no se guarda).
  2. Llamar a `validateJson(content)`. Si `valid: false` → error: "JSON inválido: " + el mensaje de error, bajo el textarea. **No se guarda.**
  3. Si es válido → llamar `onSave({ title, content: formatted })` (usa el `formatted` que devuelve `validateJson`, así queda guardado bonito).
- El botón Cancelar vuelve sin guardar.

---

## 10. `App.jsx` — estado central y operaciones

`App.jsx` es el dueño del estado. Todos los componentes de abajo reciben datos y callbacks por props.

```jsx
function App() {
  const [data, setData] = useState(() => loadData());
  const [view, setView] = useState({ page: 'groups', groupId: null, itemId: null });

  // Persistencia automática: cada vez que data cambia, se guarda.
  useEffect(() => {
    const result = saveData(data);
    if (!result.ok) {
      window.alert('No se pudo guardar en localStorage (¿almacenamiento lleno?).');
    }
  }, [data]);

  // ... funciones de mutación (ver tabla de abajo) ...

  // ... render según view.page ...
}
```

### Tabla de operaciones (todas reciben la nueva data a `setData`)

| Operación | Reglas |
|---|---|
| `createGroup(name)` | Añade a `groups` un grupo `{ id: makeId(), name, createdAt: now(), headerFields: [], items: [] }` y navega a abrirlo. |
| `renameGroup(groupId, name)` | Cambia `name` si no está vacío. |
| `deleteGroup(groupId)` | Filtra `groups` quitando el id y navega a `'groups'`. |
| `addHeaderField(groupId, key, value)` | Push en `headerFields` de ese grupo: `{ id: makeId(), key, value }`. |
| `updateHeaderField(groupId, fieldId, patch)` | Merge del patch en el campo correspondiente. |
| `removeHeaderField(groupId, fieldId)` | Filtra quitando el campo. |
| `createItem(groupId, { title, content })` | Push en `items` del grupo: `{ id: makeId(), title, content, createdAt: now(), updatedAt: now() }`. |
| `updateItem(groupId, itemId, { title, content })` | Actualiza `title`, `content` y `updatedAt: now()`. |
| `deleteItem(groupId, itemId)` | Filtra quitando el item. |

Patrón recomendado para las mutaciones (inmutables, con spread/map/filter como en los ejemplos):

```jsx
const updateGroup = (groupId, updater) =>
  setData((d) => ({
    ...d,
    groups: d.groups.map((g) => (g.id === groupId ? updater(g) : g)),
  }));

// Ejemplo de uso:
const addHeaderField = (groupId, key, value) =>
  updateGroup(groupId, (g) => ({
    ...g,
    headerFields: [...g.headerFields, { id: makeId(), key, value }],
  }));
```

El `render` final de `App.jsx`:

```jsx
const group = data.groups.find((g) => g.id === view.groupId) || null;
const item = group ? group.items.find((i) => i.id === view.itemId) || null : null;

if (view.page === 'group' && !group) return goGroupsSafe(); // o simplemente render de GroupsView
// ... similar para 'item' y 'itemForm'

switch (view.page) {
  case 'group':
    return <GroupDetail group={group} /* props del §9 */ />;
  case 'item':
    return <JsonItemView group={group} item={item} /* props */ />;
  case 'itemForm':
    return <JsonItemForm group={group} item={item} /* props */ />;
  default:
    return <GroupsView data={data} /* props */ />;
}
```

*(Si `group`/`item` no existen, cae siempre al `default` para no mostrar pantallas rotas.)*

---

## 11. Plan de construcción paso a paso

Construye **en este orden** y verifica cada paso antes de seguir.

1. **Scaffold + Tailwind** (§7). Verificar: `npm run dev` carga sin errores.
2. **`src/lib/storage.js`** (§6, copiar tal cual). Verificar: la app sigue funcionando.
3. **Shell de `App.jsx`**: estado `data` + `view`, `useEffect` de persistencia, `switch` de render con las 4 pantallas (pueden renderizar texto temporal). Verificar: sin errores en consola.
4. **`GroupsView` + `GroupCard`** con crear/eliminar/abrir y estado vacío. Verificar: crear "Factura 0001", F5 → sigue apareciendo (localStorage funciona).
5. **`GroupDetail`**: volver, renombrar, eliminar grupo. Verificar: F5 → los cambios persisten.
6. **`HeaderFields`**: añadir/editar/quitar campos. Verificar: añade `endpoint` y `ambiente`, F5 → persisten.
7. **`JsonItemForm` + `createItem/updateItem`**: crear y editar JSONs con validación. Verificar: JSON inválido muestra error y no guarda; JSON válido aparece en la lista.
8. **`JsonItemView` + copiado**: ver formateado, copiar con feedback. Verificar: botón cambia a "✅ ¡Copiado!" y al pegar (Ctrl+V) sale el JSON.
9. **`JsonItemCard` completo + borrado de items** y botón copiar directo en la fila. Verificar toda la checklist del §12.

---

## 12. Criterios de aceptación (checklist final)

Marcar cada punto probándolo en el navegador:

- [ ] Con la app vacía: mensaje de vacío + botón "Nueva agrupación" visible.
- [ ] Crear agrupación "Factura 0001" → aparece en la lista con "0 JSONs".
- [ ] Abrir el grupo → encabezado vacío y lista de JSONs vacía, ambos con su mensaje suave.
- [ ] Añadir al encabezado `endpoint` y `ambiente` → se muestran; F5 → siguen ahí.
- [ ] Añadir JSON título "Crear factura" con un JSON válido → aparece en la lista con fecha.
- [ ] Intentar guardar `{"numero":` (inválido) → error rojo visible, no se guarda, el texto escrito no se pierde.
- [ ] Pulsar "Ver" → JSON mostrado formateado (sangrías) en bloque oscuro con scroll.
- [ ] Pulsar "Copiar" (en la fila y en la vista) → botón muestra "✅ ¡Copiado!" 2s y el contenido se puede pegar en Postman (Body → raw → JSON) correctamente.
- [ ] Editar un JSON → cambia y `updatedAt` se actualiza.
- [ ] Eliminar un JSON y una agrupación → pide confirmación y elimina solo al aceptar.
- [ ] F5 en cualquier momento → vuelve a la pantalla principal **sin perder datos**.
- [ ] Sin errores ni warnings en la consola del navegador.

---

## 13. Casos límite y errores (comportamiento obligatorio)

| Caso | Comportamiento |
|---|---|
| JSON inválido al guardar | Mensaje rojo bajo el textarea con el error del parser; NO guardar; NO borrar lo escrito. |
| localStorage lleno o bloqueado | `saveData` devuelve `{ ok: false }` → `window.alert('No se pudo guardar…')`. |
| `groupId`/`itemId` inválido en la vista (p.ej. tras borrar) | Renderiza la pantalla principal, nunca una pantalla rota. |
| Nombres/títulos duplicados | Permitidos. |
| JSON muy grande (miles de líneas) | `<pre>` y textarea con `overflow-auto` y alturas máximas; la app no se congela visiblemente. |
| Copiar falla (contexto no seguro) | Fallback con `textarea` + `execCommand`; si también falla → `window.alert`. |
| Nombre de grupo vacío al crear/renombrar | No se aplica el cambio. |
| Campo de encabezado con clave o valor vacío | No se añade. |

---

## 14. Qué NO debe hacer la IA implementadora

- No usar TypeScript.
- No instalar react-router, redux, zustand, axios, uuid, date-fns ni librerías de iconos o highlight.
- No crear backend, archivos `server/`, ni llamadas `fetch`.
- No crear tests ni CI.
- No usar `alert`/`confirm` personalizados de librería — usar `window.confirm` y `window.alert` nativos.
- No cambiar la clave `jsonstore.v1` ni la estructura de datos del §3.
- No dejar texto en inglés en la interfaz.
