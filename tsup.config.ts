import { tsupConfig } from "@travelerdev/tsup-config";

export default tsupConfig({
  entry: {
    index: "src/index.ts",
    config: "src/ConfigService/index.ts"
  }
});
