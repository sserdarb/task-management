import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import path from "path"

// https://vitejs.dev/config/
export default defineConfig({
  base: "/toolbox/task-management/",
  plugins: [react()],
  resolve: {
    alias: {
      // Firebase → FlowTask own-backend shims (see services/shim-*). Only the
      // subset the app imports is aliased.
      "firebase/app": path.resolve(__dirname, "services/shim-app.ts"),
      "firebase/auth": path.resolve(__dirname, "services/shim-auth.ts"),
      "firebase/firestore": path.resolve(__dirname, "services/shim-firestore.ts"),
    }
  },
  define: {
    "process.env.API_KEY": JSON.stringify(process.env.API_KEY)
  }
})
