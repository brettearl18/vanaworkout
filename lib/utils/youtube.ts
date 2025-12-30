/**
 * Extracts YouTube video ID from various YouTube URL formats
 * Supports:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - VIDEO_ID (if already just an ID)
 */
export function extractYouTubeVideoId(url: string | null | undefined): string | null {
  if (!url) return null

  // If it's already just an ID (11 characters, alphanumeric, hyphens, underscores)
  if (/^[a-zA-Z0-9_-]{11}$/.test(url.trim())) {
    return url.trim()
  }

  // Match various YouTube URL patterns
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match && match[1]) {
      return match[1]
    }
  }

  return null
}

/**
 * Validates if a string is a valid YouTube URL or video ID
 */
export function isValidYouTubeUrl(url: string | null | undefined): boolean {
  if (!url) return false
  return extractYouTubeVideoId(url) !== null
}

/**
 * Converts a YouTube video ID to an embed URL
 */
export function getYouTubeEmbedUrl(videoId: string | null | undefined): string | null {
  if (!videoId) return null
  const id = extractYouTubeVideoId(videoId)
  if (!id) return null
  return `https://www.youtube.com/embed/${id}`
}

/**
 * Converts a YouTube video ID to a watch URL
 */
export function getYouTubeWatchUrl(videoId: string | null | undefined): string | null {
  if (!videoId) return null
  const id = extractYouTubeVideoId(videoId)
  if (!id) return null
  return `https://www.youtube.com/watch?v=${id}`
}


