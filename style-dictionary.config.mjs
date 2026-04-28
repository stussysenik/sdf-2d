export default {
  source: ["src/theme/tokens.json"],
  platforms: {
    css: {
      transformGroup: "css",
      buildPath: "resources/public/theme/",
      files: [
        {
          destination: "tokens.css",
          format: "css/variables"
        }
      ]
    }
  }
};
