import { useEffect, useRef, useState } from 'react'

export default function JsonItemCard({ item, onOpen, onCopy, onEdit, onDelete }) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current)
  }, [])

  const handleCopy = async () => {
    const ok = await onCopy()
    if (!ok) return
    setCopied(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setCopied(false), 2000)
  }

  const handleDelete = () => {
    if (window.confirm('¿Eliminar este JSON?')) onDelete()
  }

  return (
    <div className="bg-slate-50 rounded-lg border border-slate-200 p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-slate-800 truncate">📄 {item.title}</p>
          <p className="text-sm text-slate-500">{item.updatedAt}</p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpen}
            className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
          >
            Ver
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
          >
            {copied ? '✅ ¡Copiado!' : '📋 Copiar'}
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
          >
            ✏️ Editar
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
    </div>
  )
}
