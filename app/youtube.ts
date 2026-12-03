/** Accept individual YouTube videos, including live-event and Shorts links. */
export function youtubeVideoId(value: string): string | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    const host = url.hostname.toLowerCase();
    let id: string | null = null;
    if (host === 'youtu.be') {
      if (url.pathname.split('/').length === 2) id = url.pathname.slice(1);
    } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) {
      if (url.pathname === '/watch' && !host.endsWith('nocookie.com')) id = url.searchParams.get('v');
      else id = url.pathname.match(/^\/(?:embed|live|shorts)\/([\w-]{11})\/?$/)?.[1] ?? null;
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}

export function videoValidationError(videos: unknown): string | null {
  if (!Array.isArray(videos)) return 'Videos must be a list.';
  const ids = new Set<string>();
  for (const [index, video] of videos.entries()) {
    const label = `Video ${index + 1}`;
    if (!video || typeof video !== 'object' || typeof video.id !== 'string' || !video.id.trim() || ids.has(video.id)) return `${label}: invalid or duplicate video ID.`;
    ids.add(video.id);
    if (typeof video.title !== 'string' || !video.title.trim()) return `${label}: add a title.`;
    if (typeof video.url !== 'string' || !youtubeVideoId(video.url)) return `${label}: paste a valid HTTPS YouTube video or livestream link.`;
    if (typeof video.description !== 'string' || !['performance', 'livestream'].includes(video.kind) || typeof video.published !== 'boolean') return `${label}: invalid video details.`;
  }
  return null;
}

/**
 * Channel uploads the academy chose to leave out of the Watch list, as video IDs. Links are reduced to
 * their ID; anything else is dropped, and each ID is kept once.
 */
export function hiddenVideoIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const ids = value.map((item) => typeof item !== "string" ? null : /^[\w-]{11}$/.test(item.trim()) ? item.trim() : youtubeVideoId(item));
  return [...new Set(ids.filter((id): id is string => id !== null))].slice(0, 200);
}

export function youtubeChannelId(value: string): string | null {
  const input = value.trim();
  if (/^UC[\w-]{22}$/.test(input)) return input;
  try {
    const url = new URL(input);
    if (url.protocol !== "https:" || url.username || url.password || url.port || !["youtube.com", "www.youtube.com"].includes(url.hostname)) return null;
    return url.pathname.match(/^\/channel\/(UC[\w-]{22})\/?$/)?.[1] ?? null;
  } catch { return null; }
}

export function channelValidationError(value: unknown): string | null {
  return typeof value === "string" && (value === "" || youtubeChannelId(value)) ? null : "Use a YouTube channel ID (UC…) or its /channel/ link for automatic uploads.";
}

export type ChannelVideo = { id: string; title: string; published: string; views?: number };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'" };
function decodeXml(text: string) {
  return text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (whole, code: string) => {
    if (code[0] === "#") {
      const point = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(point) && point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : whole;
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

/** The entries of a channel's public uploads feed (youtube.com/feeds/videos.xml), newest first. */
export function parseChannelFeed(xml: string): ChannelVideo[] {
  const videos: ChannelVideo[] = [];
  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
    const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    const published = entry.match(/<published>([^<]+)<\/published>/)?.[1] ?? "";
    const views = entry.match(/<media:statistics views="(\d+)"/)?.[1];
    if (!id || !title || videos.some((video) => video.id === id)) continue;
    videos.push({ id, title: decodeXml(title).trim(), published: Number.isNaN(Date.parse(published)) ? "" : published, ...(views === undefined ? {} : { views: Number(views) }) });
  }
  return videos;
}
