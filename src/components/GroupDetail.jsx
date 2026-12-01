import { useState } from 'react'
import HeaderFields from './HeaderFields.jsx'
import JsonItemCard from './JsonItemCard.jsx'

export default function GroupDetail({
  group,
  onBack,
  onRenameGroup,
  onDeleteGroup,
  onAddField,
  onRemoveField,
  onUpdateField,
  onNewItem,
  onOpenItem,
  onEditItem,
  onCopyItem,
  onDeleteItem,
}) {
  const [editandoNombre, setEditandoNombre] = useState(false)
  const [nuevoNombre, setNuevoNombre] = useState(group.name)

  const guardarNombre = () => {
    if (!nuevoNombre.trim()) return
    onRenameGroup(group.id, nuevoNombre)
    setEditandoNombre(false)
  }

  const handleDeleteGroup = () => {
    if (window.confirm(`¿Eliminar la agrupación "${group.name}" y todos sus JSONs?`)) {
      onDeleteGroup(group.id)
    }
  }

  return (
    <div className="bg-slate-100 min-h-screen">
      <div className="max-w-4xl mx-auto p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
          >
            ← Volver
          </button>
          <button
            type="button"
            onClick={handleDeleteGroup}
            className="text-red-600 hover:bg-red-50 rounded-lg px-3 py-2 text-sm"
          >
            🗑️ Eliminar grupo
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          {editandoNombre ? (
            <div className="flex flex-wrap items-center gap-2">
              <input
                autoFocus
                type="text"
                value={nuevoNombre}
                onChange={(e) => setNuevoNombre(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') guardarNombre()
                  if (e.key === 'Escape') setEditandoNombre(false)
                }}
                className="border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 flex-1"
              />
              <button
                type="button"
                onClick={guardarNombre}
                className="bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700"
              >
                Guardar
              </button>
              <button
                type="button"
                onClick={() => setEditandoNombre(false)}
                className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">{group.name}</h1>
              <button
                type="button"
                onClick={() => {
                  setNuevoNombre(group.name)
                  setEditandoNombre(true)
                }}
                className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
                title="Renombrar agrupación"
              >
                ✏️
              </button>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <HeaderFields
            fields={group.headerFields}
            onAdd={(key, value) => onAddField(group.id, key, value)}
            onRemove={(fieldId) => onRemoveField(group.id, fieldId)}
            onUpdate={(fieldId, patch) => onUpdateField(group.id, fieldId, patch)}
          />
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-semibold text-slate-800">
              JSONs guardados ({group.items.length})
            </h2>
            <button
              type="button"
              onClick={onNewItem}
              className="bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700"
            >
              + Añadir JSON
            </button>
          </div>

          {group.items.length === 0 ? (
            <p className="text-center text-slate-500 py-12">
              Esta agrupación aún no tiene JSONs.
            </p>
          ) : (
            <div className="space-y-3">
              {group.items.map((item) => (
                <JsonItemCard
                  key={item.id}
                  item={item}
                  onOpen={() => onOpenItem(item.id)}
                  onCopy={() => onCopyItem(item)}
                  onEdit={() => onEditItem(item.id)}
                  onDelete={() => onDeleteItem(item.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
