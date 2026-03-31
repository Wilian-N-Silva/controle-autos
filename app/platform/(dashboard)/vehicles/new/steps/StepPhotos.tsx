import Button from '@/app/components/button'
import type { VehicleInsert } from '@/types'
import { useState, useRef } from 'react'
import { StarIcon, TrashIcon, ArrowUpIcon, ArrowDownIcon } from 'lucide-react'

type StepPhotosProps = {
  onUpdate: (fields: Partial<VehicleInsert>) => void
  onNext: () => void
  onBack: () => void
  initialData?: Partial<VehicleInsert> | null
}

export default function StepPhotos({
  onUpdate,
  onNext,
  onBack,
  initialData,
}: StepPhotosProps) {
  const [photos, setPhotos] = useState<string[]>(
    (initialData?.photos as string[]) ?? [],
  )
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    setError(null)

    const newUrls: string[] = []

    for (const file of Array.from(files)) {
      try {
        const formData = new FormData()
        formData.append('file', file)

        const res = await fetch('/api/vehicles/upload', {
          method: 'POST',
          body: formData,
        })

        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error || 'Upload failed')
        }

        const { url } = await res.json()
        newUrls.push(url)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Erro ao enviar foto',
        )
      }
    }

    setPhotos((prev) => [...prev, ...newUrls])
    setUploading(false)

    // Reset input so the same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function removePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  function setCover(index: number) {
    setPhotos((prev) => {
      const next = [...prev]
      const [photo] = next.splice(index, 1)
      next.unshift(photo)
      return next
    })
  }

  function moveUp(index: number) {
    if (index === 0) return
    setPhotos((prev) => {
      const next = [...prev]
      ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
      return next
    })
  }

  function moveDown(index: number) {
    if (index === photos.length - 1) return
    setPhotos((prev) => {
      const next = [...prev]
      ;[next[index], next[index + 1]] = [next[index + 1], next[index]]
      return next
    })
  }

  function handleContinue() {
    onUpdate({
      photos: photos as unknown as VehicleInsert['photos'],
    })
    onNext()
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto">
      <h2 className="text-lg font-medium">Fotos do veículo</h2>

      <div className="flex flex-col gap-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={handleFileSelect}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center text-white/40 hover:border-white/40 hover:text-white/60 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-wait"
        >
          {uploading
            ? 'Enviando...'
            : 'Clique para selecionar fotos ou arraste aqui'}
        </button>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        {photos.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {photos.map((url, index) => (
              <div
                key={url}
                className="relative group rounded-lg overflow-hidden border border-white/10"
              >
                <img
                  src={url}
                  alt={`Foto ${index + 1}`}
                  className="w-full aspect-square object-cover"
                />
                {index === 0 && (
                  <div className="absolute top-2 left-2 bg-yellow-500 text-black text-xs px-2 py-0.5 rounded-full font-medium">
                    Capa
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  {index !== 0 && (
                    <button
                      type="button"
                      onClick={() => setCover(index)}
                      className="p-1.5 rounded-full bg-white/20 hover:bg-yellow-500/80 transition-colors"
                      title="Definir como capa"
                    >
                      <StarIcon className="w-4 h-4" />
                    </button>
                  )}
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => moveUp(index)}
                      className="p-1.5 rounded-full bg-white/20 hover:bg-white/40 transition-colors"
                      title="Mover para cima"
                    >
                      <ArrowUpIcon className="w-4 h-4" />
                    </button>
                  )}
                  {index < photos.length - 1 && (
                    <button
                      type="button"
                      onClick={() => moveDown(index)}
                      className="p-1.5 rounded-full bg-white/20 hover:bg-white/40 transition-colors"
                      title="Mover para baixo"
                    >
                      <ArrowDownIcon className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removePhoto(index)}
                    className="p-1.5 rounded-full bg-white/20 hover:bg-red-500/80 transition-colors"
                    title="Remover"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {photos.length === 0 && (
          <p className="text-white/40 text-sm text-center">
            Nenhuma foto adicionada. Você pode adicionar depois.
          </p>
        )}
      </div>

      <div className="flex flex-row gap-4 justify-center">
        <Button variant="ghost" onClick={onBack}>
          Voltar
        </Button>
        <Button onClick={handleContinue}>Continuar</Button>
      </div>
    </div>
  )
}
