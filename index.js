const puppeteer = require("puppeteer");

function parseArgs(argv) {
  const positionals = [];
  const flags = {};

  for (const arg of argv) {
    if (arg.startsWith("--")) {
      const [rawKey, rawValue] = arg.slice(2).split("=");
      flags[rawKey] = rawValue === undefined ? "true" : rawValue;
    } else {
      positionals.push(arg);
    }
  }

  return { positionals, flags };
}

async function login(page, baseUrl, email, password, delayMs) {
  await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 0 });

  await page.waitForSelector("#login-email", { timeout: 0 });
  await page.type("#login-email", email, { delay: delayMs });
  await page.click("#login-submit");

  await page.waitForSelector("#login-password", { timeout: 0 });
  await page.type("#login-password", password, { delay: delayMs });
  await page.click("#login-submit");

  await page.waitForSelector(".nav-tabs", { timeout: 0 });
}

async function gotoCheckIn(page) {
  // Keep behavior aligned with your older script but with URL fallback.
  const checkInTabSelector = ".nav-tabs li:nth-child(2)";

  if (await page.$(checkInTabSelector)) {
    await page.click(checkInTabSelector);
  } else {
    await page.goto("https://app.littlehotelier.com/reports/check_in", {
      waitUntil: "domcontentloaded",
      timeout: 0
    });
  }

  await page.waitForSelector("body", { timeout: 0 });
}

async function scrapeCheckInRows(page) {
  return page.evaluate(() => {
    const table = document.querySelector("table");
    if (!table) return [];

    const rows = Array.from(table.querySelectorAll("tbody tr"));
    return rows.map((row) =>
      Array.from(row.querySelectorAll("td"))
        .map((cell) => cell.textContent.trim())
        .filter(Boolean)
    );
  });
}

async function runCustomWorkflow(page, rows) {
  // Placeholder for your new end-step logic.
  // Example ideas:
  // - assign rooms based on arrival/departure windows
  // - click into guest details and capture special requests
  // - export transformed data to CSV/JSON
  console.log(`Scraped ${rows.length} check-in row(s).`);
  if (rows[0]) {
    console.log("First row snapshot:", rows[0]);
  }
  await page.bringToFront();
}

async function main() {
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const email = positionals[0];
  const password = positionals[1];

  if (!email || !password) {
    console.error("Usage: node index.js <email> <password> [--headless=true|false] [--baseUrl=<url>]");
    process.exit(1);
  }

  const baseUrl = flags.baseUrl || "https://app.littlehotelier.com/";
  const headless = flags.headless === "true";
  const delayMs = 60;

  const browser = await puppeteer.launch({ headless });
  const page = await browser.newPage();

  try {
    await login(page, baseUrl, email, password, delayMs);
    await gotoCheckIn(page);
    const rows = await scrapeCheckInRows(page);
    await runCustomWorkflow(page, rows);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error("Automation failed:", err);
  process.exit(1);
});
