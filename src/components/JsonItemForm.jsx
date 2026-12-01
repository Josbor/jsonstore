import { useState } from 'react'
import { validateJson } from '../lib/storage.js'

export default function JsonItemForm({ group, item, onSave, onCancel }) {
  const [title, setTitle] = useState(item ? item.title : '')
  const [content, setContent] = useState(item ? item.content : '{}')
  const [error, setError] = useState('')

  const handleGuardar = () => {
    if (!title.trim()) {
      setError('El título es obligatorio.')
      return
    }
    const resultado = validateJson(content)
    if (!resultado.valid) {
      setError('JSON inválido: ' + resultado.error)
      return
    }
    setError('')
    onSave({ title: title.trim(), content: resultado.formatted })
  }

  return (
    <div className="bg-slate-100 min-h-screen">
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {item ? 'Editar JSON' : 'Nuevo JSON'}
              </h1>
              <p className="text-sm text-slate-500 mt-1">{group.name}</p>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
            >
              Cancelar
            </button>
          </div>

          <label htmlFor="titulo-json" className="block text-sm font-medium text-slate-700 mb-2">
            Título del JSON
          </label>
          <input
            id="titulo-json"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              setError('')
            }}
            placeholder="Ej. Crear factura"
            className="border border-slate-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {error === 'El título es obligatorio.' && (
            <p className="text-red-600 text-sm mt-2">{error}</p>
          )}

          <label htmlFor="contenido-json" className="block text-sm font-medium text-slate-700 mb-2 mt-4">
            Contenido (JSON)
          </label>
          <textarea
            id="contenido-json"
            value={content}
            onChange={(e) => {
              setContent(e.target.value)
              setError('')
            }}
            spellCheck={false}
            className="border border-slate-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm min-h-[200px]"
          />
          {error.startsWith('JSON inválido:') && (
            <p className="text-red-600 text-sm mt-2">{error}</p>
          )}

          <div className="flex gap-2 mt-4">
            <button
              type="button"
              onClick={handleGuardar}
              className="bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700"
            >
              💾 Guardar
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
