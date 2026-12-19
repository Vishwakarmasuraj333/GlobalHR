import type { Metadata } from "next";
import { ToursContent } from "@/components/marketing/ToursContent";

export const metadata: Metadata = {
  title: "Tour — Performance Reviews, Time Tracking & Recruitment",
  description:
    "Explore Global HR modules: Streamline performance reviews, make time tracking a breeze, improve recruitment, and manage every HR process in one place.",
};

export default function TourPage() {
  return <ToursContent />;
}
