import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Markdown Memo Cloud",
    short_name: "Memo Cloud",
    description: "安全なMarkdownクラウドメモ",
    start_url: "/",
    display: "standalone",
    background_color: "#fafafa",
    theme_color: "#4f46e5",
  };
}
