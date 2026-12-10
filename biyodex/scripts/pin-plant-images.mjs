import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = join(projectRoot, "src", "features", "herbdex", "plant-images.json");
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const extensionByType = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"], ["image/gif", "gif"]]);

for (const [slug, images] of Object.entries(manifest)) {
  if (!Array.isArray(images) || !images.length) throw new Error(`No image entries for ${slug}`);
  for (const [index, image] of images.entries()) {
    const source = new URL(image.imageUrl);
    if (source.protocol !== "https:" || !["upload.wikimedia.org", "thumb.wikimedia.org"].includes(source.hostname)) {
      throw new Error(`Unapproved image host for ${slug}: ${source.hostname}`);
    }
    let response;
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      response = await fetch(source, { headers: { "User-Agent": "BiyoDex/1.0 (licensed botanical image pinning; contact: project maintainers)" } });
      if (response.ok) break;
      if (![429, 500, 502, 503, 504].includes(response.status) || attempt === 5) {
        throw new Error(`Image download failed for ${slug}/${image.title}: HTTP ${response.status}`);
      }
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
    const contentType = response.headers.get("content-type")?.split(";")[0].toLowerCase();
    const extension = extensionByType.get(contentType);
    if (!extension) throw new Error(`Unsupported image type for ${slug}/${image.title}: ${contentType ?? "missing"}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length || bytes.length > 8 * 1024 * 1024) throw new Error(`Unexpected image size for ${slug}/${image.title}: ${bytes.length}`);
    const relativePath = ["public", "plants", slug, `${String(index + 1).padStart(2, "0")}.${extension}`].join("/");
    const absolutePath = join(projectRoot, ...relativePath.split("/"));
    await mkdir(dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, bytes);
    image.localPath = `/${relativePath.split("/").join("/")}`;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
}

await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`Pinned ${Object.values(manifest).reduce((total, images) => total + images.length, 0)} licensed plant images locally.`);
