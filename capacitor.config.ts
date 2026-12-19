import type { CapacitorConfig } from "@capacitor/cli";
import { APP_ID, APP_NAME } from "./src/app-identity.ts";

const config: CapacitorConfig = {
  appId: APP_ID,
  appName: APP_NAME,
  webDir: "dist",
  android: {
    allowMixedContent: false,
  },
  server: {
    androidScheme: "https",
  },
};

export default config;
