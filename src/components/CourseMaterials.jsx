
import { useEffect, useState } from 'react'

const DB_NAME = 'acadova-materials'
const STORE_NAME = 'materials'

const openDatabase = () =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)

    request.onupgradeneeded = () => {
      const db = request.result

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
        })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

const getAllItems = async () => {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).getAll()

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)

    transaction.oncomplete = () => db.close()
  })
}

const saveItem = async item => {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')

    transaction.objectStore(STORE_NAME).put(item)

    transaction.oncomplete = () => {
      db.close()
      resolve()
    }

    transaction.onerror = () => {
      db.close()
      reject(transaction.error)
    }
  })
}

const removeItem = async id => {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')

    transaction.objectStore(STORE_NAME).delete(id)

    transaction.oncomplete = () => {
      db.close()
      resolve()
    }

    transaction.onerror = () => {
      db.close()
      reject(transaction.error)
    }
  })
}

function CourseMaterials({ course, theme, onBack }) {
  const dark = theme === 'dark'

  const [items, setItems] = useState([])
  const [currentFolder, setCurrentFolder] = useState(null)
  const [folderName, setFolderName] = useState('')
  const [showFolderInput, setShowFolderInput] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const styles = dark
    ? {
        page: 'bg-[#151B1A] text-[#E7F0EC]',
        card: 'bg-[#1D2724] border-[#34433D]',
        surface: 'bg-[#222E2A] border-[#34433D]',
        input: 'bg-[#151B1A] border-[#34433D] text-[#E7F0EC]',
        muted: 'text-[#9BAFA6]',
        button: 'bg-[#29483D] text-[#A9E8CB] hover:bg-[#345A4B]',
      }
    : {
        page: 'bg-[#EAF1F7] text-[#263746]',
        card: 'bg-white border-[#D4E1EC]',
        surface: 'bg-[#F3F7FA] border-[#D4E1EC]',
        input: 'bg-white border-[#D4E1EC] text-[#263746]',
        muted: 'text-[#718497]',
        button: 'bg-[#263746] text-white hover:bg-[#3A5267]',
      }

  const refreshItems = async () => {
    try {
      setLoading(true)
      const allItems = await getAllItems()

      setItems(
        allItems.filter(item => item.courseId === course.id)
      )
      setError('')
    } catch {
      setError('Unable to load course materials.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshItems()
  }, [course.id])

  const visibleItems = items.filter(
    item => item.parentId === (currentFolder?.id || null)
  )

  const folders = visibleItems.filter(
    item => item.type === 'folder'
  )

  const files = visibleItems.filter(
    item => item.type === 'file'
  )

  const createFolder = async () => {
    const name = folderName.trim()

    if (!name) return

    const duplicate = visibleItems.some(
      item => item.name.toLowerCase() === name.toLowerCase()
    )

    if (duplicate) {
      setError('A folder or file with this name already exists here.')
      return
    }

    try {
      await saveItem({
        id: crypto.randomUUID(),
        courseId: course.id,
        parentId: currentFolder?.id || null,
        type: 'folder',
        name,
        createdAt: Date.now(),
      })

      setFolderName('')
      setShowFolderInput(false)
      await refreshItems()
    } catch {
      setError('Could not create folder.')
    }
  }

  const uploadFiles = async event => {
    const selectedFiles = Array.from(event.target.files || [])

    if (!selectedFiles.length) return

    try {
      for (const file of selectedFiles) {
        await saveItem({
          id: crypto.randomUUID(),
          courseId: course.id,
          parentId: currentFolder?.id || null,
          type: 'file',
          name: file.name,
          blob: file,
          fileType: file.type,
          size: file.size,
          createdAt: Date.now(),
        })
      }

      await refreshItems()
    } catch {
      setError('Upload failed. Your browser storage may be full.')
    }

    event.target.value = ''
  }

  const renameItem = async item => {
    const newName = window.prompt(
      'Enter the new name:',
      item.name
    )

    if (!newName?.trim()) return

    const cleanName = newName.trim()

    const duplicate = visibleItems.some(
      other =>
        other.id !== item.id &&
        other.name.toLowerCase() === cleanName.toLowerCase()
    )

    if (duplicate) {
      setError('An item with this name already exists here.')
      return
    }

    try {
      await saveItem({
        ...item,
        name: cleanName,
      })

      await refreshItems()
    } catch {
      setError('Could not rename item.')
    }
  }

  const deleteItem = async item => {
    const confirmed = window.confirm(
      `Delete "${item.name}"?`
    )

    if (!confirmed) return

    try {
      const idsToDelete = [item.id]

      if (item.type === 'folder') {
        const collectChildren = parentId => {
          items
            .filter(child => child.parentId === parentId)
            .forEach(child => {
              idsToDelete.push(child.id)

              if (child.type === 'folder') {
                collectChildren(child.id)
              }
            })
        }

        collectChildren(item.id)
      }

      for (const id of idsToDelete) {
        await removeItem(id)
      }

      await refreshItems()
    } catch {
      setError('Could not delete item.')
    }
  }

  const openFile = item => {
    if (!item.blob) return

    const url = URL.createObjectURL(item.blob)
    window.open(url, '_blank', 'noopener,noreferrer')

    setTimeout(() => URL.revokeObjectURL(url), 60000)
  }

  const downloadFile = item => {
    if (!item.blob) return

    const url = URL.createObjectURL(item.blob)
    const link = document.createElement('a')

    link.href = url
    link.download = item.name
    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)
  }

  const formatSize = size => {
    if (!size) return '0 KB'

    return size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className={`min-h-screen p-5 md:p-9 ${styles.page}`}>
      <div className="mx-auto max-w-4xl">

        <button
          onClick={onBack}
          className={`mb-6 rounded-xl border px-4 py-2 text-sm ${styles.card}`}
        >
          ← Back to Courses
        </button>

        <p className={`text-sm ${styles.muted}`}>
          ACADOVA / COURSE MATERIALS
        </p>

        <h1 className="mt-2 text-3xl font-bold">
          {course.name}
        </h1>

        <p className={`mt-2 text-sm ${styles.muted}`}>
          {course.code || 'Course Materials'}
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            onClick={() => {
              setShowFolderInput(!showFolderInput)
              setError('')
            }}
            className={`rounded-xl px-4 py-3 text-sm font-semibold ${styles.button}`}
          >
            + New Folder
          </button>

          <label
            className={`cursor-pointer rounded-xl border px-4 py-3 text-sm font-semibold ${styles.card}`}
          >
            + Upload Documents

            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png,.webp"
              onChange={uploadFiles}
              className="hidden"
            />
          </label>
        </div>

        {showFolderInput && (
          <div className={`mt-5 rounded-xl border p-4 ${styles.card}`}>
            <label className="text-sm font-medium">
              Folder Name
            </label>

            <input
              value={folderName}
              onChange={event => setFolderName(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter') createFolder()
              }}
              placeholder="Example: Unit 1 Notes"
              className={`mt-2 w-full rounded-xl border p-3 ${styles.input}`}
            />

            <div className="mt-3 flex gap-3">
              <button
                onClick={createFolder}
                className={`rounded-xl px-4 py-2 text-sm ${styles.button}`}
              >
                Create Folder
              </button>

              <button
                onClick={() => setShowFolderInput(false)}
                className={`rounded-xl border px-4 py-2 text-sm ${styles.card}`}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {error && (
          <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-500">
            {error}
          </p>
        )}

        <div className={`mt-7 rounded-2xl border p-5 ${styles.card}`}>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <button
              onClick={() => setCurrentFolder(null)}
              className={`font-semibold ${currentFolder ? styles.muted : ''}`}
            >
              All Materials
            </button>

            {currentFolder && (
              <>
                <span className={styles.muted}>/</span>
                <span className="font-semibold">
                  {currentFolder.name}
                </span>
              </>
            )}
          </div>

          {loading ? (
            <p className={`mt-6 text-sm ${styles.muted}`}>
              Loading materials...
            </p>
          ) : folders.length === 0 && files.length === 0 ? (
            <div className={`mt-6 rounded-xl p-8 text-center ${styles.surface}`}>
              <p className="text-lg font-semibold">
                This folder is empty
              </p>
              <p className={`mt-2 text-sm ${styles.muted}`}>
                Create a folder or upload your first document.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {folders.map(folder => (
                <div
                  key={folder.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${styles.surface}`}
                >
                  <button
                    onClick={() => setCurrentFolder(folder)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="text-2xl">📁</span>
                    <span className="truncate font-semibold">
                      {folder.name}
                    </span>
                  </button>

                  <div className="flex gap-3 text-sm">
                    <button
                      onClick={() => renameItem(folder)}
                      className={styles.muted}
                    >
                      Rename
                    </button>

                    <button
                      onClick={() => deleteItem(folder)}
                      className="text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              {files.map(file => (
                <div
                  key={file.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${styles.surface}`}
                >
                  <button
                    onClick={() => openFile(file)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="text-2xl">📄</span>

                    <span className="min-w-0">
                      <span className="block truncate font-semibold">
                        {file.name}
                      </span>
                      <span className={`text-xs ${styles.muted}`}>
                        {formatSize(file.size)}
                      </span>
                    </span>
                  </button>

                  <div className="flex gap-3 text-sm">
                    <button
                      onClick={() => downloadFile(file)}
                      className={styles.muted}
                    >
                      Download
                    </button>

                    <button
                      onClick={() => renameItem(file)}
                      className={styles.muted}
                    >
                      Rename
                    </button>

                    <button
                      onClick={() => deleteItem(file)}
                      className="text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CourseMaterials
