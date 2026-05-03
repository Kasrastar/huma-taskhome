/** @type {import("@cucumber/cucumber/lib/configuration/types").IConfiguration} */
module.exports = {
  default: {
    paths: ["features/**/*.feature"],
    requireModule: ["tsx/cjs"],
    require: ["features/support/setup.ts"],
    format: ["progress", "html:cucumber-report.html"],
    formatOptions: { snippetInterface: "async-await" },
  },
};
