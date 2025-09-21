import base from "@travelerdev/eslint-config-base";

/** @type {import("eslint").Linter.Config} */
export default [
  ...base,
  {
    rules: {
      "@typescript-eslint/no-empty-object-type": "off"
    }
  }
];
