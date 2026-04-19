export function Video({ url }: { url: string }) {
  const videoId = extractYouTubeId(url)

  if (!videoId) {
    return null
  }

  return (
    <div className="my-5 aspect-video overflow-hidden rounded-lg border border-white/10 bg-black">
      <iframe
        src={`https://www.youtube.com/embed/${videoId}`}
        title="Video tutorial"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="w-full h-full"
      />
    </div>
  )
}

function extractYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/,
  )
  return match?.[1] ?? null
}
