import type { Config } from "@react-router/dev/config";
import { routeMetadata } from "./src/content/routeMetadata";

export default {
  appDirectory: "src",
  buildDirectory: "dist",
  basename: process.env.GITHUB_PAGES === "true" ? "/portfolio-website/" : "/",
  ssr: false,
  splitRouteModules: true,
  prerender: routeMetadata.map((route) => route.path),
} satisfies Config;
