// Serve the built page under its intended hostname, without depending on DNS,
// TLS certificates or a system proxy. Worker tests run against localhost separately.
const {join, basename} = require("node:path");
const origin = "https://japan-tax-free-tracker-staging.pages.dev";
module.exports = async function openStaging(page, dist) {
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    if (url.origin !== origin || !file || file !== basename(file) || file.startsWith("."))
      return route.abort();
    return route.fulfill({path:join(dist,file)});
  });
  await page.goto(origin + "/");
  await page.waitForSelector("#staging-uat");
};
