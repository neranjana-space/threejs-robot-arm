import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.example.app",
  appName: "Robot Arm",
  webDir: "out",
  server: {
    androidScheme: "https",
  },
};

export default config;
