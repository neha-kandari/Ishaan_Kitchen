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

/** Same as `cld`, but for phone-sized screens: also caps delivered
 * resolution at 720px wide. The hero clips are mastered at 1080p — more
 * pixels than a phone screen shows and, more importantly, ~3-4x more
 * bytes than a phone's network wants to pull per scroll gesture. Confirmed
 * via a direct Cloudinary fetch: the 1080p vc_h264 clip is ~1.27MB per
 * ~6s chunk, the same clip capped at w_720 and left at mobile's default
 * q_auto is ~345KB — the actual fix for "taking too long to load" /
 * stuttering playback on mobile data. A q_98 override was tried here too
 * and reverted after lag reports — it cost ~2.8x more per clip on mobile
 * than on desktop (mobile's baseline q_auto is already more compressed),
 * which is exactly backwards for the device most sensitive to payload
 * size and decode cost. */
export function cldMobileVideo(localPath: string): string {
  const url = MANIFEST[localPath] ?? localPath;
  if (url.includes("/video/upload/")) {
    return url.replace("/video/upload/", "/video/upload/vc_h264,w_720/");
  }
  return url;
}
