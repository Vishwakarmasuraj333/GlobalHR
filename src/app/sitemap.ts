import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/tour",
    "/tours",
    "/showcase",
    "/pricing-plan",
    "/about-us",
    "/contact",
    "/how-to-use",
    "/shop",
    "/login",
    "/register",
    "/register/vendor",
    "/register/support",
    "/register/partner",
  ];

  const now = new Date();
  return routes.map((route) => ({
    url: `${siteConfig.url}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : 0.7,
  }));
}
