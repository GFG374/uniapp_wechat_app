import { fileURLToPath } from "url";
import fs from "fs/promises";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, "..");
const sourceDir = path.join(projectRoot, "node_modules", "@vant", "weapp", "dist");
const targetDir = path.join(projectRoot, "wxcomponents", "vant");

async function copyDir(src, dest) {
  await fs.rm(dest, { recursive: true, force: true });
  await fs.mkdir(dest, { recursive: true });

  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

async function main() {
  const exists = await fs
    .access(sourceDir)
    .then(() => true)
    .catch(() => false);

  if (!exists) {
    console.error("Vant Weapp not found. Please run `npm install` first.");
    process.exit(1);
  }

  await copyDir(sourceDir, targetDir);
  console.log(`Copied Vant Weapp from ${sourceDir} -> ${targetDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
