'use client'

import { useState, useRef } from 'react'
import { updateVehiclePhotos } from '../actions'
import { Upload, X, GripVertical } from 'lucide-react'

export default function PhotoManager({
  vehicleId,
  initialPhotos,
}: {
  vehicleId: string
  initialPhotos: string[]
}) {
  const [photos, setPhotos] = useState<string[]>(initialPhotos)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [dragIdx, setDragIdx] = useState<number | null>(null)

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return

    setError(null)
    setUploading(true)

    const newUrls: string[] = []
    for (const file of files) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setError('Formato inválido. Use JPEG, PNG ou WebP.')
        continue
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('Arquivo muito grande. Máximo 10MB.')
        continue
      }

      try {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('kind', 'photo')
        const res = await fetch('/api/vehicles/upload', {
          method: 'POST',
          body: formData,
        })
        if (res.ok) {
          const { url } = await res.json()
          newUrls.push(url)
        } else {
          setError('Falha ao enviar foto')
        }
      } catch {
        setError('Falha ao enviar foto')
      }
    }

    if (newUrls.length > 0) {
      const updated = [...photos, ...newUrls]
      setPhotos(updated)
      await savePhotos(updated)
    }

    setUploading(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleRemove(idx: number) {
    const updated = photos.filter((_, i) => i !== idx)
    setPhotos(updated)
    await savePhotos(updated)
  }

  function handleDragStart(idx: number) {
    setDragIdx(idx)
  }

  function handleDragOver(e: React.DragEvent, idx: number) {
    e.preventDefault()
    if (dragIdx === null || dragIdx === idx) return
    const reordered = [...photos]
    const [moved] = reordered.splice(dragIdx, 1)
    reordered.splice(idx, 0, moved)
    setPhotos(reordered)
    setDragIdx(idx)
  }

  async function handleDragEnd() {
    setDragIdx(null)
    await savePhotos(photos)
  }

  async function savePhotos(list: string[]) {
    setSaving(true)
    try {
      await updateVehiclePhotos(vehicleId, list)
    } catch {
      setError('Erro ao salvar fotos')
    }
    setSaving(false)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm text-white/40">
          Fotos ({photos.length})
          {saving && <span className="ml-2 text-white/30">Salvando...</span>}
        </h3>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/15 rounded-lg text-sm text-white/70 transition-colors disabled:opacity-50"
        >
          <Upload className="w-4 h-4" />
          {uploading ? 'Enviando...' : 'Adicionar fotos'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleUpload}
          className="hidden"
        />
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {photos.length > 0 ? (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {photos.map((url, i) => (
            <div
              key={`${url}-${i}`}
              draggable
              onDragStart={() => handleDragStart(i)}
              onDragOver={(e) => handleDragOver(e, i)}
              onDragEnd={handleDragEnd}
              className={`relative group flex-shrink-0 ${
                dragIdx === i ? 'opacity-50' : ''
              }`}
            >
              <img
                src={url}
                alt={`Foto ${i + 1}`}
                className={`rounded-lg object-cover ${
                  i === 0 ? 'w-40 h-32' : 'w-28 h-32'
                } border-2 ${i === 0 ? 'border-blue-500/50' : 'border-transparent'}`}
              />
              <div className="absolute top-1 left-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab">
                <GripVertical className="w-4 h-4 text-white drop-shadow" />
              </div>
              <button
                type="button"
                onClick={() => handleRemove(i)}
                className="absolute top-1 right-1 w-6 h-6 bg-red-500/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
              >
                <X className="w-3.5 h-3.5 text-white" />
              </button>
              {i === 0 && (
                <span className="absolute bottom-1 left-1 text-[10px] bg-blue-500/80 text-white px-1.5 py-0.5 rounded">
                  Capa
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div
          onClick={() => fileRef.current?.click()}
          className="flex flex-col items-center justify-center gap-2 py-8 border border-dashed border-white/20 rounded-lg cursor-pointer hover:border-white/30 transition-colors"
        >
          <Upload className="w-6 h-6 text-white/30" />
          <p className="text-sm text-white/30">Clique para adicionar fotos</p>
        </div>
      )}
    </div>
  )
}
