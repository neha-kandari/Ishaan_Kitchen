import manifest from "./cloudinaryManifest.json";

const MANIFEST: Record<string, string> = manifest;

/** Maps a local /public asset path (e.g. "/videos/v1.mp4") to its uploaded
 * Cloudinary URL, so images/video are served from Cloudinary's CDN instead
 * of this app's own server. Falls back to the local path if the asset isn't
 * in the manifest (e.g. a new file added after the migration, not yet
 * re-uploaded), so nothing silently breaks. */
export function cld(localPath: string): string {
  const url = MANIFEST[localPath] ?? localPath;
  // Force H.264 for every video delivery. Cloudinary otherwise negotiates
  // the codec per request (Vary: User-Agent) and will serve HEVC to any
  // client whose UA looks like an iPhone/Safari — including Chromium's
  // mobile device emulation, which has no HEVC decoder and fails with
  // MEDIA_ERR_SRC_NOT_SUPPORTED. H.264 is the one codec every browser and
  // device actually decodes, so pin it rather than trust the negotiation.
  //
  // q_auto:best: reverted back down from q_98 (~2.84MB/clip) after reports
  // of site-wide lag — the sharper encode was never free, and with 5 clips
  // in the hero sequence the extra ~50% per clip was real added weight on
  // exactly the section that most needs to load fast. q_auto:best still
  // looks good and costs ~1.89MB/clip.
  if (url.includes("/video/upload/")) {
    return url.replace("/video/upload/", "/video/upload/vc_h264,q_auto:best/");
  }
  return url;
}

/** Same as `cld`, but for phone-sized screens: caps delivered resolution at
 * 1080px wide instead of desktop's native ~1920px. w_720 was tried first
 * and reported back as visibly blurry — most phones render this section at
 * a physical width (CSS width × devicePixelRatio) above 720px, so the
 * source was being upscaled by the browser on exactly the devices this
 * function targets. w_1080 covers that real physical width for the vast
 * majority of phones; q_auto:best matches desktop's quality tier so mobile
 * isn't visibly softer, while still letting Cloudinary's perceptual
 * optimizer shrink the high-bitrate source down to a sane delivered size. */
export function cldMobileVideo(localPath: string): string {
  const url = MANIFEST[localPath] ?? localPath;
  if (url.includes("/video/upload/")) {
    return url.replace("/video/upload/", "/video/upload/vc_h264,q_auto:best,w_1080/");
  }
  return url;
}

/** Cloudinary can derive a still-frame JPEG straight from an uploaded video
 * URL, so a video's very first frame can be shown as a `poster` immediately
 * — before the video itself has buffered enough to paint anything — instead
 * of a blank/black box while it loads. `so_0` takes the frame at 0s. */
export function cldVideoPoster(localPath: string): string {
  const url = MANIFEST[localPath] ?? localPath;
  if (!url.includes("/video/upload/")) return url;
  return url
    .replace("/video/upload/", "/video/upload/so_0,q_60,w_960,f_jpg/")
    .replace(/\.mp4$/, ".jpg");
}
