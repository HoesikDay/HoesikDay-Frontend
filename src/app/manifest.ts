import type { MetadataRoute } from "next";

/**
 * /manifest.webmanifest — 홈 화면에 추가할 때 쓰는 앱 정보.
 * 아이폰은 홈 화면에 추가한 앱에서만 알림을 받을 수 있어서 필요하다
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "회식날",
    short_name: "회식날",
    description: "회식 일정·장소·귀가 조율",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: "ko",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
