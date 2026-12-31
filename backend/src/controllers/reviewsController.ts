import type { Request, Response } from "express";
import { getGoogleReviews } from "../lib/googleReviews.js";

export async function getReviews(_req: Request, res: Response): Promise<void> {
  const result = await getGoogleReviews();
  if (!result) {
    res.status(404).json({ error: "Google reviews are not configured" });
    return;
  }
  res.json(result);
}
