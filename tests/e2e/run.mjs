#!/usr/bin/env node
/**
 * MARYMA end-to-end smoke suite.
 *
 * Boots a Next.js server on a spare port (or reuses BASE_URL), then drives a
 * headless Chromium through the real customer journeys: browsing, search,
 * cart, wishlist, currency, checkout with a coupon, mobile navigation and 404.
 *
 * Every spec runs in its own browser context, so localStorage (cart, wishlist,
 * orders) never leaks from one journey into the next.
 *
 * usage:
 *   npm run test:e2e                 # spawns `next dev` on port 4321
 *   BASE_URL=http://localhost:3000 npm run test:e2e
 *
 * Env:
 *   BASE_URL    reuse an already running server instead of spawning one
 *   E2E_PORT    port to spawn the server on (default 4321)
 *   E2E_HEADFUL set to 1 to watch the browser
 *   CHROME_PATH path to a Chrome/Chromium binary (defaults to @sparticuz/chromium)
 */

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

const PORT = Number(process.env.E2E_PORT || 4321);
const BASE = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "maryma2026";

// the suite gets its own database file so it never touches data/db.json
const E2E_DB = path.join(process.cwd(), "data", "db.e2e.json");
const SERVER_ENV = {
  MARYMA_DB_PATH: E2E_DB,
  ADMIN_PASSWORD,
  // never touch the live Supabase project from the test run
  SUPABASE_URL: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ server */

const DIST_DIR = process.env.E2E_DIST_DIR || ".next-e2e";
const USE_DEV = process.env.E2E_DEV === "1";

let server = null;
let buildLog = [];

async function reachable(url) {
  try {
    const res = await fetch(url, { redirect: "manual" });
    return res.status;
  } catch {
    return 0;
  }
}

function runProcess(command, args, env) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: process.cwd(),
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", ...env },
      stdio: ["ignore", "pipe", "pipe"],
    });
    const capture = (chunk) => {
      buildLog.push(chunk.toString());
      if (buildLog.length > 400) buildLog = buildLog.slice(-400);
    };
    child.stdout.on("data", capture);
    child.stderr.on("data", capture);
    child.on("exit", (code) => resolve(code));
  });
}

async function waitForServer() {
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    if (server && server.exitCode !== null) break;
    if (await reachable(BASE + "/")) return true;
    await sleep(500);
  }
  return false;
}

async function ensureServer() {
  if (await reachable(BASE + "/")) {
    console.log(`• reusing server at ${BASE}`);
    return;
  }

  if (USE_DEV) {
    console.log(`• starting next dev on port ${PORT}`);
    server = spawn("npx", ["next", "dev", "-p", String(PORT)], {
      cwd: process.cwd(),
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", ...SERVER_ENV },
      stdio: ["ignore", "pipe", "pipe"],
      detached: true,
    });
    server.stdout.on("data", (c) => buildLog.push(c.toString()));
    server.stderr.on("data", (c) => buildLog.push(c.toString()));
  } else {
    rmSync(E2E_DB, { force: true });
  console.log(`• building for production (distDir=${DIST_DIR})`);
    const code = await runProcess("npx", ["next", "build"], {
      NEXT_DIST_DIR: DIST_DIR,
      ...SERVER_ENV,
    });
    if (code !== 0) {
      console.error("build failed:\n" + buildLog.join(""));
      process.exit(1);
    }
    console.log(`• starting next start on port ${PORT}`);
    server = spawn("npx", ["next", "start", "-p", String(PORT)], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NEXT_TELEMETRY_DISABLED: "1",
        NEXT_DIST_DIR: DIST_DIR,
        ...SERVER_ENV,
      },
      stdio: ["ignore", "pipe", "pipe"],
      detached: true,
    });
    server.stdout.on("data", (c) => buildLog.push(c.toString()));
    server.stderr.on("data", (c) => buildLog.push(c.toString()));
  }

  if (!(await waitForServer())) {
    console.error("server did not start:\n" + buildLog.join(""));
    await stopServer();
    process.exit(1);
  }
}

async function stopServer() {
  if (!server || server.exitCode !== null) return;
  const signalGroup = (signal) => {
    try {
      process.kill(-server.pid, signal); // npx spawns next-server as a child
    } catch {
      server.kill(signal);
    }
  };
  signalGroup("SIGTERM");
  await sleep(1000);
  if (server.exitCode === null) signalGroup("SIGKILL");
}

/* ----------------------------------------------------------------- browser */

async function launchBrowser() {
  const executablePath =
    process.env.CHROME_PATH || (await chromium.executablePath());

  // some Linux images ship without libnss3/libnspr4 — let CHROMIUM_LIBS point
  // at a folder holding them instead of editing the global env by hand
  if (process.env.CHROMIUM_LIBS) {
    process.env.LD_LIBRARY_PATH = [
      process.env.CHROMIUM_LIBS,
      process.env.LD_LIBRARY_PATH,
    ]
      .filter(Boolean)
      .join(":");
  }

  try {
    return await launch(executablePath);
  } catch (error) {
    if (/shared libraries|cannot open shared object/.test(String(error))) {
      console.error(
        [
          "",
          "Chromium needs a few system libraries on Linux (libnss3, libnspr4,",
          "libatk, libgbm, fonts…). Either install them, e.g.",
          "  sudo apt-get install -y libnss3 libnspr4 libatk1.0-0 libatk-bridge2.0-0 \\",
          "    libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 \\",
          "    libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libasound2 fonts-liberation",
          "or point the suite at a folder that already contains them:",
          "  CHROMIUM_LIBS=/path/to/libs npm run test:e2e",
          "",
        ].join("\n")
      );
    }
    throw error;
  }
}

function launch(executablePath) {
  return puppeteer.launch({
    executablePath,
    headless: process.env.E2E_HEADFUL === "1" ? false : "shell",
    args: [
      ...chromium.args,
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--font-render-hinting=none",
    ],
  });
}

/* ------------------------------------------------------------------- specs */

const specs = [];
const spec = (name, fn) => specs.push({ name, fn });

const count = (page, selector) => page.$$eval(selector, (els) => els.length);
const text = (page, selector) =>
  page.$eval(selector, (el) => el.textContent.trim());
const visible = async (page, selector) =>
  (await count(page, selector)) > 0;

async function open(browser, path = "/", viewport = { width: 1440, height: 900 }) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport(viewport);
  page.contextRef = context;
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push("pageerror: " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") page.errors.push("console: " + m.text());
  });
  await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
  await sleep(450); // let React hydrate before clicking anything
  return page;
}

const closePage = (page) => page.contextRef.close();

/** click an add-to-cart button, retrying while the page hydrates */
async function addToCart(page, selector) {
  for (let attempt = 0; attempt < 5; attempt++) {
    await page.click(selector).catch(() => {});
    try {
      await page.waitForSelector(".drawer .cart-item", { timeout: 2500 });
      await sleep(500); // let the slide-in animation finish
      return;
    } catch {
      await sleep(400);
    }
  }
  throw new Error(`${selector} did not open the cart drawer`);
}

/** find a header button by its text and click it for real */
async function clickHeaderButton(page, snippet) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const handle = await page.evaluateHandle(
      (needle) =>
        [...document.querySelectorAll(".site-header button")].find((b) =>
          b.textContent.includes(needle)
        ),
      snippet
    );
    const element = handle.asElement();
    if (element) {
      await element.click();
      return;
    }
    await sleep(300);
  }
  throw new Error(`no header button containing "${snippet}"`);
}

/** click that tolerates slide-in animations and lazy hydration */
async function safeClick(page, selector, { timeout = 8000 } = {}) {
  const deadline = Date.now() + timeout;
  let last;
  while (Date.now() < deadline) {
    try {
      await page.waitForSelector(selector, { visible: true, timeout: 1500 });
      await page.$eval(selector, (el) =>
        el.scrollIntoView({ block: "center", inline: "center" })
      );
      await sleep(150);
      await page.click(selector);
      return;
    } catch (error) {
      last = error;
      await sleep(300);
    }
  }
  throw last || new Error(`could not click ${selector}`);
}

spec("الصفحة الرئيسية تعرض الهوية والعنوان الرئيسي", async (browser) => {
  const page = await open(browser);
  await page.waitForSelector(".hero-title");

  assert.match(
    await text(page, ".hero-title"),
    /أكبر تجمع لمتاجر الشنط في مصر/
  );
  assert.match(await text(page, ".hero-sub"), /كل الماركات/);
  assert.equal(await count(page, ".main-nav a"), 7, "7 nav links");
  assert.equal(await count(page, ".trust-item"), 5, "5 trust items");
  assert.equal(await count(page, ".cat-grid .cat-card"), 7, "7 category tiles");
  assert.match(await page.title(), /MARYMA|ماريمة/);

  const products = await count(page, ".product-card");
  assert.ok(products >= 4, `home shows products (found ${products})`);
  await closePage(page);
});

spec("كل الصفحات العامة ترد بـ 200 والمسار المجهول 404", async () => {
  const routes = [
    "/",
    "/brands",
    "/category/women",
    "/category/evening",
    "/product/burgundy-baguette",
    "/offers",
    "/cart",
    "/checkout",
    "/wishlist",
    "/stores",
    "/track",
    "/help",
    "/about",
    "/search?q=باجيت",
    "/sitemap.xml",
    "/robots.txt",
  ];

  for (const route of routes) {
    const status = await reachable(BASE + route);
    assert.equal(status, 200, `${route} → ${status}`);
  }
  assert.equal(await reachable(BASE + "/not-a-real-page"), 404);
});

spec("إضافة شنطة للسلة تفتح السلة وتحدّث العدّاد", async (browser) => {
  const page = await open(browser);
  await page.waitForSelector(".product-card .pc-add");
  const name = await text(page, ".product-card .pc-name");

  await addToCart(page, ".product-card .pc-add");

  assert.ok(
    (await text(page, ".drawer")).includes(name.split(" ")[0]),
    "drawer lists the added product"
  );
  assert.equal(await count(page, ".drawer .cart-item"), 1);
  assert.equal(await text(page, ".site-header .badge-count"), "1");
  assert.match(await text(page, ".drawer .sum-row.total"), /ج\.م/);
  await closePage(page);
});

spec("الزيادة والحذف من داخل السلة", async (browser) => {
  const page = await open(browser);
  await page.waitForSelector(".product-card .pc-add");
  await addToCart(page, ".product-card .pc-add");

  await safeClick(page, '.drawer button[aria-label="زيادة"]');
  await page.waitForFunction(
    () => document.querySelector(".site-header .badge-count")?.textContent === "2"
  );

  await safeClick(page, '.drawer button[aria-label="حذف"]');
  await page.waitForSelector(".drawer .empty-state");
  assert.equal(await count(page, ".drawer .cart-item"), 0);
  assert.equal(
    await count(page, ".site-header .badge-count"),
    0,
    "cart badge disappears when the cart is empty"
  );
  await closePage(page);
});

spec("البحث يعرض نتائج ويوصّل لصفحة المنتج", async (browser) => {
  const page = await open(browser);
  await page.waitForSelector('.site-header button[aria-label="بحث"]');
  await safeClick(page, '.site-header button[aria-label="بحث"]');
  await page.waitForSelector(".search-input-wrap input");

  await page.type(".search-input-wrap input", "سواريه");
  await page.waitForSelector(".search-result");
  const results = await count(page, ".search-result");
  assert.ok(results > 0, `search returned ${results} results`);

  await page.click(".search-result");
  await page.waitForFunction(() => location.pathname.startsWith("/product/"));
  assert.ok((await text(page, ".pdp-title")).length > 3, "product page rendered");
  await closePage(page);
});

spec("صفحة المنتج تضيف للسلة وتفتح السلة", async (browser) => {
  const page = await open(browser, "/product/burgundy-baguette");
  await page.waitForSelector(".pdp-add");
  await addToCart(page, ".pdp-add");

  assert.equal(await count(page, ".drawer .cart-item"), 1);
  assert.equal(
    await page.$eval('.drawer a[href="/checkout"]', (a) => a.getAttribute("href")),
    "/checkout"
  );

  // a second colour becomes a second line in the cart
  await safeClick(page, ".drawer-close");
  await page.waitForFunction(() => !document.querySelector(".drawer"));
  await safeClick(page, ".color-row .color-swatch:nth-child(2)");
  await sleep(200);
  await addToCart(page, ".pdp-add");
  assert.equal(
    await count(page, ".drawer .cart-item"),
    2,
    "second colour = second line"
  );
  await closePage(page);
});

spec("كوبون MARYMA20 + إتمام الطلب ينتج رقم طلب", async (browser) => {
  const page = await open(browser);
  await page.waitForSelector(".product-card .pc-add");
  await addToCart(page, ".product-card .pc-add");
  await safeClick(page, ".drawer-close");
  await page.waitForFunction(() => !document.querySelector(".drawer"));

  await page.goto(BASE + "/checkout", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#name");
  await sleep(400);

  await page.type("#name", "منة عبد الرحمن");
  await page.type("#phone", "01012345678");
  await page.select("#gov", "الجيزة");
  await page.type("#city", "الدقي");
  await page.type("#address", "شارع التحرير، عمارة 12، الدور الثالث");

  await page.type('input[aria-label="كود الخصم"]', "MARYMA20");
  await safeClick(page, ".coupon-row button");
  await page.waitForSelector(".coupon-ok");

  assert.match(await text(page, ".coupon-ok"), /20%|MARYMA20|خصم/);

  await safeClick(page, '.checkout-grid button[type="submit"]');
  await page.waitForSelector(".order-success", { timeout: 20000 });

  const number = await text(page, ".order-number");
  assert.match(number, /MRY-\d{6}/);
  assert.match(await text(page, ".order-success"), /اتسجل|شكرًا/);

  // the order is persisted and traceable from /track
  const code = number.match(/MRY-\d{6}/)[0];
  await page.goto(BASE + "/track", { waitUntil: "domcontentloaded" });
  await sleep(400);
  await page.type('input[aria-label="رقم الطلب"]', code);
  await page.keyboard.press("Enter");
  await sleep(800);
  assert.match(
    await page.evaluate(() => document.body.innerText),
    /قيد التجهيز/
  );
  await closePage(page);
});

spec("تبديل العملة يغيّر الأسعار لدولار", async (browser) => {
  const page = await open(browser);
  await page.waitForSelector(".product-card .price-now");
  assert.match(await text(page, ".product-card .price-now"), /ج\.م/);

  await clickHeaderButton(page, "EGP");
  await page.waitForFunction(() =>
    [...document.querySelectorAll("button")].some((b) =>
      b.textContent.trim().startsWith("USD")
    )
  );
  await page.evaluate(() => {
    [...document.querySelectorAll("button")]
      .find((b) => b.textContent.trim().startsWith("USD"))
      .click();
  });
  await page.waitForFunction(
    () => document.querySelector(".product-card .price-now")?.textContent.trim().startsWith("$"),
    { timeout: 5000 }
  );
  await closePage(page);
});

spec("المفضلة تحتفظ بالمنتج", async (browser) => {
  const page = await open(browser);
  await page.waitForSelector(".product-card .pc-wish");

  for (let i = 0; i < 5; i++) {
    await safeClick(page, ".product-card .pc-wish", { timeout: 2000 }).catch(() => {});
    try {
      await page.waitForFunction(
        () => document.querySelector(".site-header .badge-count")?.textContent === "1",
        { timeout: 1500 }
      );
      break;
    } catch {
      await sleep(300);
    }
  }

  await page.goto(BASE + "/wishlist", { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".product-card");
  assert.ok((await count(page, ".product-card")) >= 1);
  await closePage(page);
});

spec("الموبايل: القائمة تفتح من غير سكرول أفقي", async (browser) => {
  const page = await open(browser, "/", {
    width: 390,
    height: 844,
    isMobile: true,
    hasTouch: true,
  });
  await page.waitForSelector('button[aria-label="القائمة"]');
  await safeClick(page, 'button[aria-label="القائمة"]');
  await page.waitForSelector(".mobile-menu");
  await sleep(900);

  const links = await page.$$eval(".mobile-menu a", (els) => els.length);
  assert.ok(links >= 9, `mobile menu has ${links} links`);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  assert.ok(overflow <= 1, `horizontal overflow is ${overflow}px`);

  const heroFont = await page.$eval(".hero-title", (el) =>
    parseFloat(getComputedStyle(el).fontSize)
  );
  assert.ok(heroFont >= 24, `mobile hero title is ${heroFont}px`);
  await closePage(page);
});

spec("صفحة 404 بالتصميم", async (browser) => {
  const page = await open(browser, "/not-a-real-page");
  await page.waitForSelector("h1, h2");
  const body = await page.evaluate(() => document.body.innerText);
  assert.match(body, /404|مش موجودة|مش لاقيين/);
  await closePage(page);
});

/* -------------------------------------------------------------- admin area */

async function adminLogin(page) {
  await page.goto(BASE + "/admin", { waitUntil: "domcontentloaded" });
  await page.waitForSelector('input[type="password"]', { timeout: 20000 });
  await page.type('input[type="password"]', ADMIN_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForSelector(".adm-tabs", { timeout: 20000 });
  await sleep(400);
}

spec("لوحة التحكم محمية بكلمة سر", async (browser) => {
  const page = await open(browser, "/admin");
  await page.waitForSelector('input[type="password"]', { timeout: 20000 });
  assert.equal(await count(page, ".adm-tabs"), 0, "dashboard is hidden");

  await page.type('input[type="password"]', "wrong-password");
  await page.click('button[type="submit"]');
  await page.waitForSelector(".adm-error", { timeout: 10000 });
  assert.match(await text(page, ".adm-error"), /غلط/);
  assert.equal(await count(page, ".adm-tabs"), 0, "still locked");

  const guest = await fetch(BASE + "/api/admin/data");
  assert.equal(guest.status, 401, "admin api is protected");
  await closePage(page);
});

spec("إضافة منتج من اللوحة يظهر في المتجر", async (browser) => {
  const page = await open(browser, "/admin");
  await page.waitForSelector('input[type="password"]', { timeout: 20000 });
  await page.type('input[type="password"]', ADMIN_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForSelector(".adm-tabs", { timeout: 20000 });

  await page.evaluate(() =>
    [...document.querySelectorAll(".adm-tab")]
      .find((tab) => tab.textContent.includes("المنتجات"))
      .click()
  );
  await page.waitForSelector(".adm-table tbody tr");

  await page.evaluate(() =>
    [...document.querySelectorAll("button")]
      .find((button) => button.textContent.includes("منتج جديد"))
      .click()
  );
  await page.waitForSelector("#product-form");

  const name = "E2E Test Bag";
  await page.type('#product-form input[placeholder*="باجيت"]', name);
  await page.type('#product-form input[placeholder="2450"]', "1234");
  await page.type('#product-form input[placeholder="3100"]', "1600");
  await page.type(
    '#product-form input[placeholder="/images/p-burgundy.jpg"]',
    "/images/p-burgundy.jpg"
  );
  await page.type(
    "#product-form textarea",
    "منتج اختبار بيتضاف ويتشال من الـ E2E"
  );

  await page.click('button[type="submit"][form="product-form"]');
  await page.waitForSelector(".adm-toast", { timeout: 20000 });
  await page.waitForFunction(
    (wanted) =>
      [...document.querySelectorAll(".adm-table tbody tr")].some((row) =>
        row.textContent.includes(wanted)
      ),
    { timeout: 15000 },
    name
  );

  // the storefront picks it up immediately
  const shop = await open(browser, "/product/e2e-test-bag");
  await shop.waitForSelector(".pdp-title");
  assert.equal(await text(shop, ".pdp-title"), name);
  await closePage(shop);

  // …and deleting it removes the page again
  const row = await page.evaluateHandle((wanted) =>
    [...document.querySelectorAll(".adm-table tbody tr")].find((tr) =>
      tr.textContent.includes(wanted)
    ), name);
  const deleteButton = await row.asElement().$("button.danger");
  await deleteButton.click();
  await page.waitForSelector(".adm-modal");
  await page.evaluate(() =>
    [...document.querySelectorAll(".adm-modal button")]
      .find((button) => button.textContent.includes("أيوه"))
      .click()
  );
  await page.waitForFunction(
    (wanted) =>
      ![...document.querySelectorAll(".adm-table tbody tr")].some((row) =>
        row.textContent.includes(wanted)
      ),
    { timeout: 15000 },
    name
  );

  const gone = await fetch(BASE + "/product/e2e-test-bag");
  assert.equal(gone.status, 404, "product page is removed");
  await closePage(page);
});

spec("طلبات المتجر بتوصل للوحة التحكم وبنتغير حالتها", async (browser) => {
  const page = await open(browser, "/admin");
  await page.waitForSelector('input[type="password"]', { timeout: 20000 });
  await page.type('input[type="password"]', ADMIN_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForSelector(".adm-tabs", { timeout: 20000 });

  await page.evaluate(() =>
    [...document.querySelectorAll(".adm-tab")]
      .find((tab) => tab.textContent.includes("الطلبات"))
      .click()
  );
  await page.waitForSelector(".adm-table tbody tr");

  const numbers = await page.$$eval(".adm-table tbody tr td:first-child strong", (els) =>
    els.map((el) => el.textContent.trim())
  );
  assert.ok(numbers.length >= 1, "at least one order arrived from checkout");
  assert.match(numbers[0], /^MRY-\d{6}$/);

  await page.evaluate(() =>
    [...document.querySelectorAll(".adm-table tbody tr button")]
      .find((button) => button.textContent.includes("تفاصيل"))
      .click()
  );
  await page.waitForSelector(".adm-modal");

  await page.evaluate(() =>
    [...document.querySelectorAll(".adm-modal button")]
      .find((button) => button.textContent.includes("تم الشحن"))
      .click()
  );
  await page.waitForSelector(".adm-toast", { timeout: 15000 });

  const data = await page.evaluate(async () => {
    const res = await fetch("/api/admin/data");
    return res.json();
  });
  assert.equal(data.orders[0].status, "تم الشحن", "status persisted to the db");
  await closePage(page);
});

spec("تعديل الإعدادات بيحفظ وبيوصل للمتجر", async (browser) => {
  const page = await open(browser, "/admin");
  await page.waitForSelector('input[type="password"]', { timeout: 20000 });
  await page.type('input[type="password"]', ADMIN_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForSelector(".adm-tabs", { timeout: 20000 });

  await page.evaluate(() =>
    [...document.querySelectorAll(".adm-tab")]
      .find((tab) => tab.textContent.includes("الإعدادات"))
      .click()
  );
  await page.waitForSelector("input[type=number]");
  await page.evaluate(() => {
    const input = [...document.querySelectorAll("input[type=number]")][1];
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value"
    ).set;
    setter.call(input, "42");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.evaluate(() =>
    [...document.querySelectorAll("button")]
      .find((button) => button.textContent.includes("حفظ الإعدادات"))
      .click()
  );
  await page.waitForSelector(".adm-toast", { timeout: 15000 });

  const settings = await page.evaluate(async () => {
    const res = await fetch("/api/admin/data");
    return (await res.json()).settings;
  });
  assert.equal(settings.shippingFee, 42);
  await closePage(page);
});

/* -------------------------------------------------------------------- main */

const results = [];
let browser;
const pageErrors = [];

try {
  await ensureServer();
  browser = await launchBrowser();
  console.log(`• chromium ready, running ${specs.length} specs\n`);

  for (const { name, fn } of specs) {
    const started = Date.now();
    try {
      await fn(browser);
      const ms = Date.now() - started;
      results.push({ name, ok: true, ms });
      console.log(`  ✓ ${name} (${ms}ms)`);
    } catch (error) {
      results.push({ name, ok: false, error });
      console.log(`  ✗ ${name}`);
      console.log(String(error.stack || error).split("\n").slice(0, 6).join("\n"));
    }
  }
} catch (error) {
  console.error("\nharness error:", error);
  results.push({ name: "harness", ok: false, error });
} finally {
  if (browser) {
    for (const context of browser.browserContexts()) {
      for (const page of await context.pages()) {
        if (page.errors && page.errors.length) {
          pageErrors.push(...page.errors.map((e) => `${page.url()} — ${e}`));
        }
      }
      await context.close().catch(() => {});
    }
    await browser.close();
  }
  await stopServer();
}

if (pageErrors.length) {
  console.log("\n⚠ console/page errors seen in the browser:");
  console.log([...new Set(pageErrors)].slice(0, 8).map((e) => "  " + e).join("\n"));
}

const passed = results.filter((r) => r.ok).length;
const failed = results.length - passed;
console.log(`\n${passed} passed, ${failed} failed — ${results.length} total`);
process.exit(failed === 0 ? 0 : 1);
