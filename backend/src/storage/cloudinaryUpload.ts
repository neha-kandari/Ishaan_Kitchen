import { createHash } from "node:crypto";
import { env } from "../config/env.js";

const BASE_URL = `https://api.cloudinary.com/v1_1/${env.cloudinaryCloudName}`;

// Cloudinary's signed-request scheme: sign every request param except
// file/api_key/signature/resource_type, sorted alphabetically, with the API
// secret appended — no SDK needed, just this and `fetch`/`FormData`, same
// convention already used for the site's other Cloudinary assets.
function sign(params: Record<string, string>): string {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(toSign + env.cloudinaryApiSecret).digest("hex");
}

export interface CloudinaryUploadResult {
  publicId: string;
  url: string;
  width: number;
  height: number;
}

/** Uploads an admin-managed photo straight to Cloudinary — the admin panel
 * never stores image bytes on this server, only the resulting Cloudinary
 * URL. `folder` is the path under `ishaan-kitchen/` the asset is filed
 * under (e.g. `gallery/kitchen`, `service-cards`). */
export async function uploadImage(
  buffer: Buffer,
  folder: string,
  filename: string
): Promise<CloudinaryUploadResult> {
  const publicId = `ishaan-kitchen/${folder}/${filename}`;
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = sign({ public_id: publicId, timestamp });

  const form = new FormData();
  form.append("file", new Blob([buffer]), filename);
  form.append("public_id", publicId);
  form.append("timestamp", timestamp);
  form.append("api_key", env.cloudinaryApiKey);
  form.append("signature", signature);

  const res = await fetch(`${BASE_URL}/image/upload`, { method: "POST", body: form });
  const body = (await res.json()) as {
    secure_url?: string;
    public_id?: string;
    width?: number;
    height?: number;
    error?: { message: string };
  };
  if (!res.ok || !body.secure_url || !body.public_id) {
    throw new Error(body.error?.message ?? "Cloudinary upload failed");
  }

  return {
    publicId: body.public_id,
    url: body.secure_url,
    width: body.width ?? 0,
    height: body.height ?? 0,
  };
}

export async function deleteCloudinaryImage(publicId: string): Promise<void> {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = sign({ public_id: publicId, timestamp });

  await fetch(`${BASE_URL}/image/destroy`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      public_id: publicId,
      timestamp,
      api_key: env.cloudinaryApiKey,
      signature,
    }),
  });
}
