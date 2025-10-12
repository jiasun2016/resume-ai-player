import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("auth", "routes/auth.tsx"),
    route("upload", "routes/upload.tsx"),
    route("api/chat", "api/chat/route.ts"),
] satisfies RouteConfig;
