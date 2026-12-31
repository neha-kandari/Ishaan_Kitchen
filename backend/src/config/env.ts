import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  mongodbUri: required("MONGODB_URI"),
  corsOrigins: (process.env.CORS_ORIGINS ?? "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  jwtSecret: required("JWT_SECRET"),
  adminUsername: required("ADMIN_USERNAME"),
  adminPasswordHash: required("ADMIN_PASSWORD_HASH"),
  netlifyBlobsSiteId: process.env.NETLIFY_BLOBS_SITE_ID,
  netlifyBlobsToken: process.env.NETLIFY_BLOBS_TOKEN,
  cloudinaryCloudName: required("CLOUDINARY_CLOUD_NAME"),
  cloudinaryApiKey: required("CLOUDINARY_API_KEY"),
  cloudinaryApiSecret: required("CLOUDINARY_API_SECRET"),
  googlePlacesApiKey: process.env.GOOGLE_PLACES_API_KEY,
  googlePlaceId: process.env.GOOGLE_PLACE_ID,
};
