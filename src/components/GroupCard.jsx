export default function GroupCard({ group, onOpen, onDelete }) {
  const resumen = group.headerFields
    .slice(0, 2)
    .map((f) => `${f.key}: ${f.value}`)
    .join(' · ')

  const handleDelete = () => {
    if (window.confirm(`¿Eliminar la agrupación "${group.name}" y todos sus JSONs?`)) {
      onDelete(group.id)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-slate-800 truncate">{group.name}</h2>
          <p className="text-sm text-slate-500 truncate mt-1">
            {resumen || 'Sin campos en el encabezado'}
          </p>
        </div>
        <span className="shrink-0 bg-slate-100 text-slate-600 rounded-full px-3 py-1 text-xs font-medium">
          {group.items.length} JSONs
        </span>
      </div>
      <div className="flex gap-2 mt-4">
        <button
          type="button"
          onClick={() => onOpen(group.id)}
          className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
        >
          Abrir
        </button>
        <button
          type="button"
          onClick={handleDelete}
          className="text-red-600 hover:bg-red-50 rounded-lg px-3 py-2 text-sm"
        >
          🗑️
        </button>
      </div>
    </div>
  )
}
