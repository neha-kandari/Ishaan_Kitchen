"use client";

import FixtureGallery from "@/components/FixtureGallery";
import { useFixtures } from "./useFixtures";

export default function FixturesLive() {
  const { kitchen, wardrobe } = useFixtures();
  return <FixtureGallery kitchen={kitchen} wardrobe={wardrobe} />;
}
