import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Kenil S. Bhungani — AI Engineer & AI Product Builder", short_name: "Kenil Bhungani", start_url: "/en", display: "browser", background_color: "#ffffff", theme_color: "#ffffff", icons: [{ src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }] };
}
