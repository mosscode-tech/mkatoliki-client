import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import process from "node:process";
import { clearTimeout, setTimeout } from "node:timers";
import { URL } from "node:url";
import { loadEnv } from "vite";

const DEFAULT_API_URL = "https://api.mkatoliki.co.ke/api";
const DEFAULT_SITE_URL = "https://mkatoliki.co.ke";
const OUTPUT_DIR = join(process.cwd(), "dist");
const { VITE_API_URL, VITE_SITE_URL } = loadEnv(
  "production",
  process.cwd(),
  "VITE_",
);
const API_URL = (VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, "");
const SITE_URL = (VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function getProductSlug(product) {
  const id = String(product?._id || product?.id || "");
  const shortId = id.slice(-6);
  const baseSlug = product?.slug || slugify(product?.name);
  const slug = baseSlug && shortId ? `${baseSlug}-${shortId}` : baseSlug || id;

  if (!slug || slug === "." || slug === ".." || /[/\\?#]/.test(slug)) {
    throw new Error(`Product "${product?.name || id}" has an invalid URL slug.`);
  }

  return slug;
}

function getProductDescription(product) {
  return String(product.description || product.name || "")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/[`*_~>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getWebUrl(value) {
  if (!value) return null;

  try {
    const url = new URL(String(value), SITE_URL);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function getLastModified(product) {
  const date = new Date(product.updatedAt || product.createdAt);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
}

function renderProductHtml(template, product, slug) {
  const productUrl = new URL(
    `/products/${encodeURIComponent(slug)}/`,
    SITE_URL,
  ).href;
  const description = getProductDescription(product);
  const shortDescription =
    description.length > 160
      ? `${description.slice(0, 157).trimEnd()}...`
      : description;
  const imageUrls = (Array.isArray(product.images) ? product.images : [])
    .map(getWebUrl)
    .filter(Boolean);
  const primaryImage = imageUrls[0];
  const price = Number(product.price);
  const sku = product.sku || product._id || product.id;
  const availability = product.available
    ? "https://schema.org/InStock"
    : "https://schema.org/OutOfStock";
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description,
    ...(imageUrls.length ? { image: imageUrls } : {}),
    ...(sku ? { sku: String(sku) } : {}),
    brand: {
      "@type": "Brand",
      name: product.brand || "Mkatoliki",
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "KES",
      price: Number.isFinite(price) ? price : 0,
      availability,
    },
  };
  const serializedSchema = JSON.stringify(productSchema).replace(
    /</g,
    "\\u003c",
  );
  const headMarkup = [
    `<title>${escapeHtml(product.name)} | Mkatoliki</title>`,
    `<meta name="description" content="${escapeHtml(shortDescription)}">`,
    `<link rel="canonical" href="${escapeHtml(productUrl)}">`,
    `<meta property="og:type" content="product">`,
    `<meta property="og:title" content="${escapeHtml(product.name)} | Mkatoliki">`,
    `<meta property="og:description" content="${escapeHtml(shortDescription)}">`,
    `<meta property="og:url" content="${escapeHtml(productUrl)}">`,
    ...(primaryImage
      ? [`<meta property="og:image" content="${escapeHtml(primaryImage)}">`]
      : []),
    `<script type="application/ld+json">${serializedSchema}</script>`,
  ].join("\n");
  const imageMarkup = primaryImage
    ? `<img src="${escapeHtml(primaryImage)}" alt="${escapeHtml(product.name)}" class="h-full w-full object-contain" width="640" height="640">`
    : "";
  const rootMarkup = `
    <main class="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <a href="/" class="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900">Back to catalogue</a>
      <article class="grid gap-8 md:grid-cols-2">
        <div class="aspect-square overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">${imageMarkup}</div>
        <div>
          ${sku ? `<p class="text-xs font-medium tracking-wide text-gray-500 uppercase">SKU: ${escapeHtml(sku)}</p>` : ""}
          <h1 class="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">${escapeHtml(product.name)}</h1>
          <p class="mt-3 text-2xl font-bold text-gray-900">${escapeHtml(formatPrice(price))}</p>
          <p class="mt-2 text-sm font-semibold ${product.available ? "text-emerald-700" : "text-red-700"}">${product.available ? "In stock" : "Out of stock"}</p>
          ${description ? `<p class="mt-5 whitespace-pre-line text-sm leading-relaxed text-gray-700">${escapeHtml(description)}</p>` : ""}
        </div>
      </article>
    </main>`;

  if (!template.includes("</head>")) {
    throw new Error("Built application HTML does not contain a closing head tag.");
  }

  const htmlWithMetadata = template
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+name=["']description["'][^>]*>/i, "")
    .replace("</head>", `${headMarkup}\n</head>`);
  const rootPattern = /<div\s+id=["']root["']\s*>\s*<\/div>/i;

  if (!rootPattern.test(htmlWithMetadata)) {
    throw new Error("Built application HTML does not contain an empty root element.");
  }

  return htmlWithMetadata.replace(rootPattern, `<div id="root">${rootMarkup}</div>`);
}

async function main() {
  const controller = new globalThis.AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let response;

  try {
    response = await fetch(`${API_URL}/products`, {
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new Error(`Product API returned HTTP ${response.status}.`);
  }

  const products = await response.json();
  if (!Array.isArray(products) || products.length === 0) {
    throw new Error("Product API returned no products to pre-render.");
  }

  const template = await readFile(join(OUTPUT_DIR, "index.html"), "utf8");
  const seenSlugs = new Set();
  const sitemapEntries = [
    `<url><loc>${escapeHtml(new URL("/", SITE_URL).href)}</loc></url>`,
  ];

  for (const product of products) {
    if (!product?.name) continue;

    const slug = getProductSlug(product);
    if (seenSlugs.has(slug)) {
      throw new Error(`Duplicate product URL slug "${slug}".`);
    }
    seenSlugs.add(slug);

    const productUrl = new URL(
      `/products/${encodeURIComponent(slug)}/`,
      SITE_URL,
    ).href;
    const productDir = join(OUTPUT_DIR, "products", slug);
    await mkdir(productDir, { recursive: true });
    await writeFile(
      join(productDir, "index.html"),
      renderProductHtml(template, product, slug),
      "utf8",
    );

    const lastModified = getLastModified(product);
    sitemapEntries.push(
      `<url><loc>${escapeHtml(productUrl)}</loc>${lastModified ? `<lastmod>${lastModified}</lastmod>` : ""}</url>`,
    );
  }

  if (seenSlugs.size === 0) {
    throw new Error("Product API returned no valid named products to pre-render.");
  }

  await writeFile(
    join(OUTPUT_DIR, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.map((entry) => `  ${entry}`).join("\n")}\n</urlset>\n`,
    "utf8",
  );
  await writeFile(
    join(OUTPUT_DIR, "robots.txt"),
    `User-agent: *\nAllow: /\nSitemap: ${new URL("/sitemap.xml", SITE_URL).href}\n`,
    "utf8",
  );

  process.stdout.write(
    `Pre-rendered ${seenSlugs.size} product pages and generated sitemap.xml and robots.txt.\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`Product pre-render failed: ${error.message}\n`);
  process.exitCode = 1;
});
