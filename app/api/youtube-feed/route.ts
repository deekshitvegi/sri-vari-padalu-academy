import { getSiteContent } from "../../content-store";
import { parseChannelFeed, youtubeChannelId, type ChannelVideo } from "../../youtube";

export const dynamic = "force-dynamic";

/* The feed changes rarely, so each server instance keeps it for a while instead of asking YouTube on every visit. */
const KEEP_MS = 15 * 60 * 1000;
let kept: { channel: string; at: number; videos: ChannelVideo[] } | undefined;

/** Latest uploads of the academy's connected YouTube channel, read from its public feed (no API key). */
export async function GET() {
  const channel = youtubeChannelId((await getSiteContent()).youtubeChannelId);
  if (!channel) return Response.json({ videos: [] }, { headers: { "cache-control": "public, max-age=300" } });
  if (kept && kept.channel === channel && Date.now() - kept.at < KEEP_MS) return Response.json({ videos: kept.videos }, { headers: { "cache-control": "public, max-age=900" } });
  try {
    const response = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channel}`, { redirect: "error", signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Feed unavailable.");
    const videos = parseChannelFeed(await response.text()).slice(0, 12);
    kept = { channel, at: Date.now(), videos };
    return Response.json({ videos }, { headers: { "cache-control": "public, max-age=900" } });
  } catch {
    return Response.json({ videos: kept?.channel === channel ? kept.videos : [] }, { headers: { "cache-control": "no-store" } });
  }
}
