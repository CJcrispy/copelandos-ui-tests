const { defineConfig } = require("cypress");
const createBundler = require("@bahmutov/cypress-esbuild-preprocessor");
const { addCucumberPreprocessorPlugin } = require("@badeball/cypress-cucumber-preprocessor");
const { createEsbuildPlugin } = require("@badeball/cypress-cucumber-preprocessor/esbuild");

const environments = {
  local: { baseUrl: "http://localhost:3000", apiUrl: "http://localhost:8080" },
  test: { baseUrl: "https://test.copelandos.app", apiUrl: "https://test.copelandos.app" },
};

const envName = process.env.ENV || "local";
const environment = environments[envName];
if (!environment) {
  throw new Error(`Unknown environment: ${envName}. Available: ${Object.keys(environments).join(", ")}`);
}

module.exports = defineConfig({
  reporter: "cypress-mochawesome-reporter",
  expose: { apiUrl: environment.apiUrl },
  e2e: {
    baseUrl: environment.baseUrl,
    specPattern: "cypress/e2e/features/*.feature",
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config);
      on("file:preprocessor", createBundler({ plugins: [createEsbuildPlugin(config)] }));
      require("cypress-mochawesome-reporter/plugin")(on);
      return config;
    },
  },
});
