import type { AcademyVideo } from "../data";
import { WatchStage } from "./watch-stage";

/** The video screen on the Gallery page and in builder gallery blocks. */
export function VideoGallery({ videos, channelId = "", hidden }: { videos: AcademyVideo[]; channelId?: string; hidden?: string[] }) {
  return <WatchStage id="videos" eyebrow="Performances and livestreams" title="Videos" copy="Videos from the academy’s YouTube channel play here, including its livestreams." videos={videos} channelId={channelId} hidden={hidden} />;
}
