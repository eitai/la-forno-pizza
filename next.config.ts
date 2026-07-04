import type { NextConfig } from "next";

/**
 * פריסה סטטית ל־GitHub Pages תחת תת־נתיב /la-forno-pizza.
 * output:'export' מייצר אתר סטטי (out/), basePath/assetPrefix מקדימים את
 * כל הנכסים בתת־הנתיב, trailingSlash תואם לאופן ש־Pages מגיש index.html,
 * ו־images.unoptimized נדרש כי אין שרת אופטימיזציה של next/image באחסון סטטי.
 */
const basePath = "/la-forno-pizza";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
