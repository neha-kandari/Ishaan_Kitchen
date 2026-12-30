import type { Metadata } from "next";
import ContactContent from "./ContactContent";

export const metadata: Metadata = {
  title: "Contact | Ishaan Kitchen",
  description:
    "Book a complimentary consultation with Ishaan Kitchen. Tell us about your space and one of our designers will be in touch within 48 hours.",
};

export default function ContactPage() {
  return <ContactContent />;
}
