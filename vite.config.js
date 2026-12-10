import { resolve } from "path";
import { defineConfig } from "vite";

const __dirname = import.meta.dirname;

export default defineConfig({
  root: "src/",

  build: {
    outDir: "../dist",
    rollupOptions: {
      input: {
        main: resolve(__dirname, "src/index.html"),
        packages: resolve(__dirname, "src/packages/index.html"),
        "create-package": resolve(__dirname, "src/create-package/index.html"),
        "update-package": resolve(__dirname, "src/update-package/index.html"),
        "delete-package": resolve(__dirname, "src/delete-package/index.html"),
        "clients": resolve(__dirname, "src/clients/index.html"),
        "delivery-prices":resolve(__dirname, "src/delivery-prices/index.html"),
      },
    },
  },
});
