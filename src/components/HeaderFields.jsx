import { useState } from 'react'

export default function HeaderFields({ fields, onAdd, onRemove, onUpdate }) {
  const [key, setKey] = useState('')
  const [value, setValue] = useState('')

  const handleAdd = (e) => {
    e.preventDefault()
    if (!key.trim() || !value.trim()) return
    onAdd(key, value)
    setKey('')
    setValue('')
  }

  return (
    <section>
      <h2 className="text-lg font-semibold text-slate-800">Encabezado</h2>
      <p className="text-sm text-slate-500 mt-1">
        Campos informativos del caso (clave/valor). Define los que necesites.
      </p>

      {fields.length === 0 ? (
        <p className="text-sm text-slate-500 py-3">Sin campos todavía.</p>
      ) : (
        <div className="space-y-2 mt-3">
          {fields.map((field) => (
            <div key={field.id} className="flex items-center gap-2">
              <input
                type="text"
                aria-label="Clave"
                value={field.key}
                onChange={(e) => onUpdate(field.id, { key: e.target.value })}
                className="border border-slate-300 rounded-lg px-3 py-2 w-1/3 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              />
              <input
                type="text"
                aria-label="Valor"
                value={field.value}
                onChange={(e) => onUpdate(field.id, { value: e.target.value })}
                className="border border-slate-300 rounded-lg px-3 py-2 flex-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={() => onRemove(field.id)}
                className="text-red-600 hover:bg-red-50 rounded-lg px-3 py-2 text-sm"
                title="Quitar campo"
              >
                x
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleAdd} className="flex flex-wrap gap-2 mt-3">
        <input
          type="text"
          aria-label="Nueva clave"
          placeholder="Clave"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="text"
          aria-label="Nuevo valor"
          placeholder="Valor"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
        >
          + Añadir campo
        </button>
      </form>
    </section>
  )
}
