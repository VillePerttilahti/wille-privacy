import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/* Sivu pysyy staattisena HTML:nä. Tämä paketoi liikekerroksen ja
   React-saarekkeet yhdeksi tavalliseksi skriptiksi (IIFE) ja yhdeksi
   tyylitiedostoksi kansioon ../assets/dist, josta index.html lataa ne. */
export default defineConfig({
  plugins: [react()],
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: "../assets/dist",
    emptyOutDir: true,
    lib: {
      entry: "src/main.js",
      name: "WilleLiike",
      formats: ["iife"],
      fileName: () => "app.js",
      cssFileName: "app"
    }
  }
});
