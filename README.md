# Academic & Open-Source Showcase Site (`spirlness.github.io`)

A streamlined static personal website built with **Next.js 16 (App Router, `output: "export"`)**, **React 19**, and **Tailwind CSS v4** for GitHub Pages. Everything is authored directly in Git as plain Markdown/MDX, JSON, and BibTeX files—no database, no CMS, and no heavy runtime dependencies.

## Features

- **Home (`/`)**: Personal profile, research focus areas, featured projects, selected publications, recent writing, and updates timeline.
- **Projects (`/projects`, `/projects/[id]`)**: Filterable showcase of open-source repositories, research tools, benchmarks, and datasets with optional cover media, category/status badges, tag filtering, direct quick links (`code`, `docs`, `demo`, `paper`, `dataset`, `slides`, `project`), and optional MDX detail pages.
- **Publications & Academic Materials (`/publications`)**:
  - Year-grouped publication list generated from `content/references.bib` with BibTeX copy modal, collapsible abstracts, and rich resource links (`url`, `pdf`, `code`, `arxiv`, `doi`, `slides`, `poster`, `dataset`, `video`, `notes`).
  - Dedicated **Academic Materials** section (`content/materials/*.json`) with category filtering for lecture notes, slides, tutorials, and open datasets.
- **Blog (`/blog`, `/blog/[slug]`, `/blog/tag/[tag]`)**: Distill-inspired MDX writing with KaTeX math (`$...$` / `<MathBlock>`), Shiki syntax highlighting, `<SideNote>`, floating table of contents, and verified inline BibTeX citations (`[@key]`).
- **Metadata & SEO**: Static `/feed.xml` (RSS), `/sitemap.xml`, `/robots.txt`, JSON-LD, and Open Graph image.

## Directory Structure

```text
├── content/
│   ├── references.bib          # Publications (BibTeX) & inline blog citations
│   ├── materials/*.json        # Standalone academic materials (notes, slides, tutorials, datasets)
│   ├── projects/*.json         # Open-source & research project metadata (+ optional <id>.mdx body)
│   ├── posts/*.mdx             # Academic blog posts & technical notes
│   └── updates/*.json          # Homepage timeline updates
├── public/                     # Static assets (images, PDFs, slides, etc.)
├── scripts/
│   ├── new-post.mjs            # Scaffold a new blog post
│   ├── new-project.mjs         # Scaffold a new open-source/research project
│   └── content-export.mjs      # Post-build static export & draft cleanup check
└── src/
    ├── app/                    # Next.js App Router pages & metadata routes
    ├── components/             # UI, MDX, project catalog, and publication/material components
    ├── content/site.ts         # Central profile, navigation, contact links, and focus areas
    └── lib/                    # Content readers, Zod schemas, BibTeX/MDX compilers, and tests
```

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Quality Checks & Static Build

```bash
npm run lint           # ESLint
npm run typecheck      # Next.js route types + TypeScript check
npm test               # Vitest unit tests + content integrity check
npm run content:check  # Content schemas, local links, assets, citations & MDX only
npm run build          # Export static site to out/ + verify exported routes
npm run start          # Preview out/ locally
```

## Authoring Guide (Git-First)

### 1. Add an Open-Source Project

Scaffold via CLI or create `content/projects/<id>.json` (and an optional `content/projects/<id>.mdx` for a detailed write-up):

```bash
npm run new-project -- my-toolkit --title "My Open-Source Toolkit" --category open-source
```

Example `content/projects/my-toolkit.json` (`thumbnail` is optional):

```json
{
  "id": "my-toolkit",
  "title": "My Open-Source Toolkit",
  "description": "Fast, reproducible solvers for scientific computing.",
  "date": "2026-01",
  "category": "open-source",
  "status": "active",
  "featured": true,
  "tags": ["Python", "Open Source", "PDE"],
  "links": {
    "code": "https://github.com/username/my-toolkit",
    "docs": "https://username.github.io/my-toolkit",
    "demo": "https://huggingface.co/spaces/username/my-toolkit",
    "paper": "https://arxiv.org/abs/2501.00001"
  }
}
```

### 2. Add a Publication

Append a standard BibTeX entry to `content/references.bib`. Optional fields `pdf`, `code`, `arxiv`, `doi`, `slides`, `poster`, `dataset`, `video`, `notes`, `url`, and `abstract` are automatically rendered on `/publications/`:

```bibtex
@inproceedings{smith2026equivariant,
  title={Equivariant Neural Solvers},
  author={Li, Fuying and Smith, Alex},
  booktitle={Proceedings of ICML},
  year={2026},
  arxiv={2601.01234},
  doi={10.1000/example.2026},
  code={https://github.com/spirlness/equivariant-solvers},
  slides={/materials/icml2026-slides.pdf},
  abstract={Short summary displayed inside a collapsible Abstract box.}
}
```

### 3. Add Standalone Academic Materials

Create `content/materials/<id>.json` (`category`: `"notes" | "slides" | "tutorial" | "dataset" | "other"`):

```json
{
  "id": "pde-lecture-notes",
  "title": "Lecture Notes on Neural Operators",
  "description": "Self-contained derivation notes and exercises.",
  "category": "notes",
  "date": "2026-02",
  "venue": "Spring Seminar",
  "tags": ["Notes", "Neural Operators"],
  "links": {
    "pdf": "/materials/pde-lecture-notes.pdf",
    "code": "https://github.com/spirlness/pde-notebooks"
  }
}
```

> Put local PDFs or slide decks under `public/materials/` and reference them with site-absolute paths like `/materials/your-file.pdf`. `npm run content:check` verifies every local file exists.

### 4. Add a Blog Post or Homepage Update

- **Blog post**: `npm run new-post -- my-note --title "My Research Note"` (creates `content/posts/my-note.mdx`). Set `draft: true` in frontmatter to preview locally while omitting from production builds.
- **Homepage update**: Create `content/updates/YYYY-MM-slug.json` with `{ "date": "YYYY-MM", "content": "...", "icon": "project", "link": "/projects/my-toolkit/" }`.
- **Personal profile**: Edit `src/content/site.ts`.

## Deployment

Pushes to `master` trigger `.github/workflows/deploy.yml`, which runs `lint`, `typecheck`, `test:coverage`, and `build` before publishing `out/` to GitHub Pages.
