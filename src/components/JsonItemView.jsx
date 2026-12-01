import { useEffect, useRef, useState } from 'react'

export default function JsonItemView({ group, item, onBack, onEdit, onCopy }) {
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

  return (
    <div className="bg-slate-100 min-h-screen">
      <div className="max-w-4xl mx-auto p-4 space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
        >
          ← Volver a la agrupación
        </button>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">📄 {item.title}</h1>
              <p className="text-sm text-slate-500 mt-1">{group.name}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onEdit}
                className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
              >
                ✏️ Editar
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700"
              >
                {copied ? '✅ ¡Copiado!' : '📋 Copiar JSON'}
              </button>
            </div>
          </div>

          <pre className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs font-mono overflow-auto max-h-[65vh] whitespace-pre mt-4">
            {item.content}
          </pre>

          <p className="text-sm text-slate-500 mt-3">
            Pégalo en Postman: Body → raw → JSON.
          </p>
        </div>
      </div>
    </div>
  )
}
