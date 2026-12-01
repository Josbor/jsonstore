import { useEffect, useState } from 'react'
import { loadData, saveData, makeId, now, copyText } from './lib/storage.js'
import GroupsView from './components/GroupsView.jsx'
import GroupDetail from './components/GroupDetail.jsx'
import JsonItemView from './components/JsonItemView.jsx'
import JsonItemForm from './components/JsonItemForm.jsx'

export default function App() {
  const [data, setData] = useState(() => loadData())
  const [view, setView] = useState({ page: 'groups', groupId: null, itemId: null })

  // Persistencia automática: cada vez que data cambia, se guarda.
  useEffect(() => {
    const result = saveData(data)
    if (!result.ok) {
      window.alert('No se pudo guardar en localStorage (¿almacenamiento lleno?).')
    }
  }, [data])

  // ---------- Navegación ----------
  const goGroups = () => setView({ page: 'groups', groupId: null, itemId: null })
  const openGroup = (groupId) => setView({ page: 'group', groupId, itemId: null })
  const openItem = (groupId, itemId) => setView({ page: 'item', groupId, itemId })
  const openItemForm = (groupId, itemId) => setView({ page: 'itemForm', groupId, itemId })

  // ---------- Operaciones ----------
  const updateGroup = (groupId, updater) =>
    setData((d) => ({
      ...d,
      groups: d.groups.map((g) => (g.id === groupId ? updater(g) : g)),
    }))

  const createGroup = (name) => {
    const trimmed = (name || '').trim()
    if (!trimmed) return
    const id = makeId()
    setData((d) => ({
      ...d,
      groups: [
        ...d.groups,
        { id, name: trimmed, createdAt: now(), headerFields: [], items: [] },
      ],
    }))
    setView({ page: 'group', groupId: id, itemId: null })
  }

  const renameGroup = (groupId, name) => {
    const trimmed = (name || '').trim()
    if (!trimmed) return
    updateGroup(groupId, (g) => ({ ...g, name: trimmed }))
  }

  const deleteGroup = (groupId) => {
    setData((d) => ({ ...d, groups: d.groups.filter((g) => g.id !== groupId) }))
    goGroups()
  }

  const addHeaderField = (groupId, key, value) => {
    const k = (key || '').trim()
    const v = (value || '').trim()
    if (!k || !v) return
    updateGroup(groupId, (g) => ({
      ...g,
      headerFields: [...g.headerFields, { id: makeId(), key: k, value: v }],
    }))
  }

  const updateHeaderField = (groupId, fieldId, patch) =>
    updateGroup(groupId, (g) => ({
      ...g,
      headerFields: g.headerFields.map((f) => (f.id === fieldId ? { ...f, ...patch } : f)),
    }))

  const removeHeaderField = (groupId, fieldId) =>
    updateGroup(groupId, (g) => ({
      ...g,
      headerFields: g.headerFields.filter((f) => f.id !== fieldId),
    }))

  const createItem = (groupId, { title, content }) => {
    const id = makeId()
    const fecha = now()
    updateGroup(groupId, (g) => ({
      ...g,
      items: [
        ...g.items,
        { id, title, content, createdAt: fecha, updatedAt: fecha },
      ],
    }))
  }

  const updateItem = (groupId, itemId, { title, content }) =>
    updateGroup(groupId, (g) => ({
      ...g,
      items: g.items.map((i) =>
        i.id === itemId ? { ...i, title, content, updatedAt: now() } : i,
      ),
    }))

  const deleteItem = (groupId, itemId) =>
    updateGroup(groupId, (g) => ({
      ...g,
      items: g.items.filter((i) => i.id !== itemId),
    }))

  const handleCopy = async (text) => {
    const ok = await copyText(text)
    if (!ok) {
      window.alert('No se pudo copiar automáticamente. Selecciona el texto manualmente.')
    }
    return ok
  }

  // ---------- Render ----------
  const group = data.groups.find((g) => g.id === view.groupId) || null
  const item = group ? group.items.find((i) => i.id === view.itemId) || null : null

  const groupsView = (
    <GroupsView
      data={data}
      onCreateGroup={createGroup}
      onOpenGroup={openGroup}
      onDeleteGroup={deleteGroup}
    />
  )

  // Si el id ya no existe (por ejemplo tras borrar), volver a la pantalla principal.
  const vistaInvalida =
    (view.page !== 'groups' && !group) ||
    (view.page === 'item' && !item) ||
    (view.page === 'itemForm' && view.itemId && !item)
  if (vistaInvalida) return groupsView

  switch (view.page) {
    case 'group':
      return (
        <GroupDetail
          group={group}
          onBack={goGroups}
          onRenameGroup={renameGroup}
          onDeleteGroup={deleteGroup}
          onAddField={addHeaderField}
          onRemoveField={removeHeaderField}
          onUpdateField={updateHeaderField}
          onNewItem={() => openItemForm(group.id, null)}
          onOpenItem={(itemId) => openItem(group.id, itemId)}
          onEditItem={(itemId) => openItemForm(group.id, itemId)}
          onCopyItem={(jsonItem) => handleCopy(jsonItem.content)}
          onDeleteItem={(itemId) => deleteItem(group.id, itemId)}
        />
      )
    case 'item':
      return (
        <JsonItemView
          group={group}
          item={item}
          onBack={() => openGroup(group.id)}
          onEdit={() => openItemForm(group.id, item.id)}
          onCopy={() => handleCopy(item.content)}
        />
      )
    case 'itemForm':
      return (
        <JsonItemForm
          group={group}
          item={item}
          onSave={(payload) => {
            if (item) updateItem(group.id, item.id, payload)
            else createItem(group.id, payload)
            openGroup(group.id)
          }}
          onCancel={() => openGroup(group.id)}
        />
      )
    default:
      return groupsView
  }
}
