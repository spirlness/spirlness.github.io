#!/usr/bin/env node
// Scaffolds a new project entry: npm run new-project -- <id> [--title "..."] [--category open-source|research|tool|dataset]
import fs from "node:fs";
import path from "node:path";

const PROJECTS_DIR = path.join(process.cwd(), "content", "projects");
const SLUG_REGEX = /^[A-Za-z0-9-]+$/;
const CATEGORIES = new Set(["open-source", "research", "tool", "dataset"]);
const USAGE = `Usage: npm run new-project -- <id> [--title "..."] [--category open-source|research|tool|dataset]

  <id>         becomes the filename and /projects/<id>/ route (^[A-Za-z0-9-]+$).
  --title      optional display title; defaults to the id in Title Case.
  --category   optional category: open-source (default), research, tool, or dataset.
  -h, --help   show this help.`;

function normalizeSlug(input) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function currentYearMonth() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${now.getFullYear()}-${month}`;
}

function titleFromSlug(slug) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function parseArgs(argv) {
  const args = { id: undefined, title: undefined, category: "open-source", help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      args.help = true;
    } else if (arg === "--title") {
      i += 1;
      if (argv[i] === undefined) throw new Error("--title requires a value");
      args.title = argv[i];
    } else if (arg.startsWith("--title=")) {
      args.title = arg.slice("--title=".length);
    } else if (arg === "--category") {
      i += 1;
      if (argv[i] === undefined) throw new Error("--category requires a value");
      args.category = argv[i];
    } else if (arg.startsWith("--category=")) {
      args.category = arg.slice("--category=".length);
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    } else if (args.id === undefined) {
      args.id = arg;
    } else {
      throw new Error(`Unexpected extra argument: ${arg}`);
    }
  }
  return args;
}

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`${error.message}\n\n${USAGE}`);
    return 1;
  }

  if (args.help) {
    console.log(USAGE);
    return 0;
  }
  if (args.id === undefined) {
    console.error(USAGE);
    return 1;
  }
  if (!CATEGORIES.has(args.category)) {
    console.error(`Invalid category "${args.category}". Expected one of: ${[...CATEGORIES].join(", ")}`);
    return 1;
  }

  const id = normalizeSlug(args.id);
  if (!SLUG_REGEX.test(id)) {
    console.error(`Invalid id "${args.id}": ids must match ^[A-Za-z0-9-]+$`);
    return 1;
  }

  fs.mkdirSync(PROJECTS_DIR, { recursive: true });
  const jsonPath = path.join(PROJECTS_DIR, `${id}.json`);
  const mdxPath = path.join(PROJECTS_DIR, `${id}.mdx`);
  if (fs.existsSync(jsonPath)) {
    console.error(`Project already exists: ${jsonPath}`);
    return 1;
  }

  const title = args.title?.trim() ? args.title : titleFromSlug(id);
  const metadata = {
    id,
    title,
    description: "One-sentence summary of what this project does and why it matters.",
    date: currentYearMonth(),
    category: args.category,
    status: "active",
    links: {
      code: `https://github.com/spirlness/${id}`,
    },
    tags: ["Open Source"],
  };

  fs.writeFileSync(jsonPath, `${JSON.stringify(metadata, null, 2)}\n`, "utf8");
  if (!fs.existsSync(mdxPath)) {
    fs.writeFileSync(
      mdxPath,
      `## Overview\n\nDescribe the motivation, key features, and quickstart usage here.\n\n## Quickstart\n\n\`\`\`bash\ngit clone https://github.com/spirlness/${id}.git\n\`\`\`\n`,
      "utf8"
    );
  }

  console.log(`Created ${path.relative(process.cwd(), jsonPath)}`);
  console.log(`Created ${path.relative(process.cwd(), mdxPath)}`);
  console.log(`\nNext steps:\n  1. Edit metadata & write-up (thumbnail is optional).\n  2. Run: npm run content:check && npm run build`);
  return 0;
}

process.exitCode = main();
