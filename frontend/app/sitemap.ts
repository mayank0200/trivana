import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["/", "/search", "/hotels", "/villas", "/resorts", "/holiday-packages", "/flights", "/trains", "/buses", "/cabs", "/parties", "/party-now", "/plan-party", "/experiences", "/ai-planner", "/trip-planner", "/group-trips", "/offers", "/about", "/contact", "/help"];
  return routes.map((url) => ({
    url: `http://localhost:3000${url}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: url === "/" ? 1 : 0.8,
  }));
}
