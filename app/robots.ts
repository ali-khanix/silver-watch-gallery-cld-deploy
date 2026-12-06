import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        // product images are served from /api/uploads, so Google must be allowed to fetch them
        allow: ["/", "/api/uploads/"],
        disallow: ["/admin", "/admin-login", "/api"],
      },
    ],
    sitemap: "https://silverwatchgallery.com/sitemap.xml",
  };
}
