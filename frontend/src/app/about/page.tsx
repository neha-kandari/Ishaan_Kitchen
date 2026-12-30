import type { Metadata } from "next";
import AboutContent from "./AboutContent";

export const metadata: Metadata = {
  title: "About | Ishaan Kitchen",
  description:
    "Ishaan Kitchen is a design studio that happens to build kitchens — founded in 2014 on the belief that a kitchen deserves the same design intelligence as every other part of the home.",
};

export default function AboutPage() {
  return <AboutContent />;
}
