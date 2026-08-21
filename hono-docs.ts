import { defineConfig } from "@rcmade/hono-docs";

export default defineConfig({
  tsConfigPath: "./tsconfig.json",
  openApi: {
    openapi: "3.0.0",
    info: { title: "My API", version: "1.0.0" },
    servers: [{ url: "http://localhost:3000" }],
  },
  outputs: {
    openApiJson: "./openapi/openapi.json",
  },
  apis: [
    {
      name: "authRoute",
      apiPrefix: "/auth", // This will be prepended to all `api` values below
      appTypePath: "src/feature/auth/server/route.ts", // Path to your AppType export
      api:[]
   },
  ],
});