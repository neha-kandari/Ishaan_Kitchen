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
  // q_auto:best: plain `vc_h264` with no quality param still gets
  // Cloudinary's default re-encode (confirmed via direct fetch: ~1.28MB for
  // a clip whose original upload was ~2.79MB — already compressed well
  // below source). q_auto:best re-targets that encode for noticeably
  // sharper detail (~1.89MB for the same clip, +~48%) while staying far
  // short of q_100's near-lossless-but-absurd 36MB. Desktop bandwidth
  // comfortably covers the difference, especially since only the active
  // and next clip are ever fully fetched at once (see Hero.tsx).
  //
  // e_sharpen:60: counteracts the softening that re-encoding always adds,
  // for a cost confirmed via direct fetch to be noise-level (~2.7KB on a
  // ~1.89MB clip) — essentially free sharpness.
  if (url.includes("/video/upload/")) {
    return url.replace("/video/upload/", "/video/upload/vc_h264,q_auto:best,e_sharpen:60/");
  }
  return url;
}

/** Same as `cld`, but for phone-sized screens: also caps delivered
 * resolution at 720px wide. The hero clips are mastered at 1080p — more
 * pixels than a phone screen shows and, more importantly, ~3-4x more
 * bytes than a phone's network wants to pull per scroll gesture. Confirmed
 * via a direct Cloudinary fetch: the 1080p vc_h264 clip is ~1.27MB per
 * ~6s chunk, the same clip capped at w_720 is ~345KB — the actual fix for
 * "taking too long to load" / stuttering playback on mobile data. */
export function cldMobileVideo(localPath: string): string {
  const url = MANIFEST[localPath] ?? localPath;
  if (url.includes("/video/upload/")) {
    return url.replace("/video/upload/", "/video/upload/vc_h264,q_auto,w_720,e_sharpen:60/");
  }
  return url;
}
