import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("auth", "routes/auth.tsx"),
    route("upload", "routes/upload.tsx"),
    route("resume/:id", "routes/resume.tsx"),
    route("api/delete-resume", "api/delete-resume/route.ts"),
    route("api/chat", "api/chat/route.ts"),
] satisfies RouteConfig;
