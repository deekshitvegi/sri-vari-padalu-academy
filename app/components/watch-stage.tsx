"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type SyntheticEvent } from "react";
import { ArrowUpRight, Play, Radio } from "lucide-react";
import type { AcademyVideo } from "../data";
import { prefersReducedMotion } from "../motion";
import { youtubeChannelId, youtubeVideoId, type ChannelVideo } from "../youtube";
import { SplitWords } from "./split-words";

type Item = {
  key: string;
  kind: "live" | "video" | "uploads";
  label: string;
  title: string;
  note?: string;
  date?: string;
  videoId?: string;
  /** Player address without query; autoplay and inline playback are added when it loads. */
  embed: string;
  watch: string;
};

const PLAYER = "https://www.youtube-nocookie.com/embed/";
const thumbnail = (id: string, size: "large" | "small") => `/api/youtube-thumbnail?id=${id}&size=${size}`;
/** A thumbnail that cannot load leaves the plain backdrop instead of a broken-image icon. */
const hideBroken = (event: SyntheticEvent<HTMLImageElement>) => { event.currentTarget.style.visibility = "hidden"; };
const day = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

function videoItem(id: string, title: string, label: string, extra: Partial<Item> = {}): Item {
  return { key: "video-" + id, kind: "video", label, title, videoId: id, embed: PLAYER + id, watch: `https://www.youtube.com/watch?v=${id}`, ...extra };
}

/**
 * A screen for the academy's YouTube videos. The list holds the livestreams and performances chosen
 * in the admin, the channel's live broadcast, its latest uploads and the full uploads playlist.
 * Nothing loads from YouTube until a visitor presses play: thumbnails come through the site.
 */
export function WatchStage({ id, eyebrow, title, copy, channelId = "", videos, hidden = [] }: {
  id: string; eyebrow?: string; title: string; copy?: string; channelId?: string; videos: AcademyVideo[];
  /** Channel uploads the academy chose to leave out (video IDs). */
  hidden?: string[];
}) {
  const channel = youtubeChannelId(channelId);
  const [feed, setFeed] = useState<ChannelVideo[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const screenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!channel) return;
    const controller = new AbortController();
    fetch("/api/youtube-feed", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() as Promise<{ videos?: ChannelVideo[] }> : { videos: [] }))
      .then((payload) => setFeed(Array.isArray(payload.videos) ? payload.videos : []))
      .catch(() => {});
    return () => controller.abort();
  }, [channel]);

  const items = useMemo(() => {
    const picked = videos.filter((video) => video.published && youtubeVideoId(video.url)).map((video) =>
      videoItem(youtubeVideoId(video.url)!, video.title, video.kind === "livestream" ? "Livestream" : "Performance", { note: video.description || undefined }));
    const list = [...picked.filter((item) => item.label === "Livestream")];
    if (channel) list.push({
      key: "live", kind: "live", label: "Live", title: "Academy livestream",
      note: "Plays the academy’s broadcast while it is live on YouTube. When nothing is being broadcast, the player says the video is unavailable.",
      embed: `${PLAYER}live_stream?channel=${channel}`, watch: `https://www.youtube.com/channel/${channel}/live`,
    });
    list.push(...picked.filter((item) => item.label !== "Livestream"));
    const shown = new Set([...list.map((item) => item.videoId), ...hidden]);
    // Entries nobody has watched yet are scheduled or offline livestreams, which would only show a notice.
    list.push(...feed.filter((video) => !shown.has(video.id) && video.views !== 0).slice(0, 8).map((video) => videoItem(video.id, video.title, "From the channel", { date: day(video.published) })));
    if (channel) list.push({
      key: "uploads", kind: "uploads", label: "Playlist", title: "All channel uploads",
      note: "Every video on the academy’s channel, newest first. Use the playlist button in the player to choose one.",
      embed: `${PLAYER}videoseries?list=UU${channel.slice(2)}`, watch: `https://www.youtube.com/channel/${channel}/videos`,
    });
    return list;
  }, [videos, feed, channel, hidden]);

  if (!items.length) return null;
  const selected = items.find((item) => item.key === chosen) ?? items.find((item) => item.kind === "video") ?? items[0];
  const isPlaying = playing === selected.key;
  const source = `${selected.embed}${selected.embed.includes("?") ? "&" : "?"}autoplay=1&playsinline=1&rel=0`;

  const choose = (item: Item) => {
    setChosen(item.key);
    setPlaying(item.key);
    const screen = screenRef.current?.getBoundingClientRect();
    if (screen && (screen.top < 0 || screen.bottom > window.innerHeight)) screenRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
  };

  return <section className="watch" id={id} aria-labelledby={`${id}-title`}>
    <div className="watch-head">
      {eyebrow && <p className="watch-eyebrow">{eyebrow}</p>}
      <h2 id={`${id}-title`}><SplitWords text={title} chars /></h2>
      {copy && <p className="watch-copy">{copy}</p>}
    </div>
    <div className="watch-stage">
      <div className="watch-main">
        <div className="watch-screen" ref={screenRef} data-kind={selected.kind}>
          {isPlaying ? <iframe key={selected.key} src={source} title={selected.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
            : <button type="button" className="watch-poster" onClick={() => { setChosen(selected.key); setPlaying(selected.key); }} aria-label={`Play ${selected.title}`}>
              {selected.videoId ? <Image key={selected.videoId} src={thumbnail(selected.videoId, "large")} alt="" fill sizes="(max-width: 900px) 100vw, 64vw" unoptimized onError={hideBroken} />
                : <span className="watch-poster-mark" aria-hidden="true">{selected.kind === "live" ? <><Radio />Live</> : "Uploads"}</span>}
              <span className="watch-play" aria-hidden="true"><Play /></span>
            </button>}
        </div>
        <div className="watch-now">
          <p className="watch-label" data-kind={selected.kind}>{selected.kind === "live" && <i aria-hidden="true" />}{selected.label}{selected.date && <span> · {selected.date}</span>}</p>
          <h3>{selected.title}</h3>
          {selected.note && <p className="watch-note">{selected.note}</p>}
          <a className="watch-out" href={selected.watch} target="_blank" rel="noreferrer">Watch on YouTube<ArrowUpRight aria-hidden="true" /></a>
        </div>
      </div>
      <ul className="watch-list" aria-label="Videos" data-lenis-prevent>
        {items.map((item) => <li key={item.key}>
          <button type="button" className="watch-item" data-kind={item.kind} aria-pressed={item.key === selected.key} onClick={() => choose(item)}>
            <span className="watch-thumb">
              {item.videoId ? <Image src={thumbnail(item.videoId, "small")} alt="" fill sizes="200px" unoptimized onError={hideBroken} />
                : <span className="watch-thumb-mark" aria-hidden="true">{item.kind === "live" ? <Radio /> : <Play />}</span>}
              {item.key === selected.key && isPlaying && <span className="watch-thumb-now">Playing</span>}
            </span>
            <span className="watch-item-copy"><small data-kind={item.kind}>{item.kind === "live" && <i aria-hidden="true" />}{item.label}{item.date && ` · ${item.date}`}</small><strong>{item.title}</strong></span>
          </button>
        </li>)}
      </ul>
    </div>
  </section>;
}
