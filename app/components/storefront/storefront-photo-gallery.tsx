'use client'

import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, ImageIcon } from 'lucide-react'

type StorefrontPhotoGalleryProps = {
  photos: string[]
  alt: string
}

export default function StorefrontPhotoGallery({
  photos,
  alt,
}: StorefrontPhotoGalleryProps) {
  const [current, setCurrent] = useState(0)

  if (photos.length === 0) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-100 text-zinc-400">
        <span className="flex flex-col items-center gap-2 text-sm">
          <ImageIcon className="h-8 w-8" />
          Sem fotos
        </span>
      </div>
    )
  }

  const prev = () => setCurrent((value) => (value === 0 ? photos.length - 1 : value - 1))
  const next = () => setCurrent((value) => (value === photos.length - 1 ? 0 : value + 1))

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-zinc-100">
        <img
          src={photos[current]}
          alt={`${alt} - foto ${current + 1}`}
          className="h-full w-full object-cover"
        />

        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Foto anterior"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md bg-black/45 text-white transition-colors hover:bg-black/65"
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Proxima foto"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md bg-black/45 text-white transition-colors hover:bg-black/65"
            >
              <ChevronRightIcon className="h-5 w-5" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-md bg-black/55 px-2.5 py-1 text-xs font-medium text-white">
              {current + 1}/{photos.length}
            </span>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((photo, index) => (
            <button
              key={photo}
              type="button"
              onClick={() => setCurrent(index)}
              className={`h-[4.5rem] w-24 shrink-0 overflow-hidden rounded-md border-2 bg-zinc-100 transition-colors ${
                index === current
                  ? 'border-[var(--tenant-primary)]'
                  : 'border-transparent hover:border-zinc-300'
              }`}
              aria-label={`Ver foto ${index + 1}`}
            >
              <img
                src={photo}
                alt={`${alt} - miniatura ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
