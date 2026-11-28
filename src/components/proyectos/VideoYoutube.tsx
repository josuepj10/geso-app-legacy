// Video de YouTube a partir del enlace normal que se pega en el panel
// (youtube.com/watch?v=…, youtu.be/…, /embed/… o /shorts/…).
function idDeYoutube(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)
  return m ? m[1] : null
}

export default function VideoYoutube({ url, titulo }: { url?: string; titulo?: string }) {
  const id = url ? idDeYoutube(url) : null
  if (!id) return null

  return (
    <div className="flex justify-center">
      <div className="w-full max-w-3xl aspect-video my-3 rounded-xl overflow-hidden shadow-lg">
        <iframe
          className="w-full h-full"
          src={`https://www.youtube.com/embed/${id}`}
          title={titulo || "Video de la Fundación GESO"}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        ></iframe>
      </div>
    </div>
  )
}
