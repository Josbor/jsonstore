import { useState } from 'react'
import GroupCard from './GroupCard.jsx'

export default function GroupsView({ data, onCreateGroup, onOpenGroup, onDeleteGroup }) {
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    onCreateGroup(name)
    setName('')
    setShowForm(false)
  }

  const cancelar = () => {
    setName('')
    setShowForm(false)
  }

  return (
    <div className="bg-slate-100 min-h-screen">
      <div className="max-w-4xl mx-auto p-4">
        <div className="flex items-center justify-between gap-3 mb-6">
          <h1 className="text-2xl font-bold text-slate-900">JSON Store</h1>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700"
          >
            + Nueva agrupación
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 mb-4"
          >
            <label htmlFor="nombre-grupo" className="block text-sm font-medium text-slate-700 mb-2">
              Nombre de la agrupación
            </label>
            <input
              id="nombre-grupo"
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Factura 0001"
              className="border border-slate-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="flex gap-2 mt-3">
              <button
                type="submit"
                className="bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700"
              >
                Crear
              </button>
              <button
                type="button"
                onClick={cancelar}
                className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {data.groups.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <p className="text-center text-slate-500 py-12">
              Aún no hay agrupaciones. Crea la primera para empezar a guardar tus JSONs.
            </p>
            <div className="text-center pb-4">
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700"
              >
                + Nueva agrupación
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {data.groups.map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                onOpen={onOpenGroup}
                onDelete={onDeleteGroup}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
