# badrudev

Source code for [badrudev.vercel.app](https://badrudev.vercel.app), the personal website of **Moh Badrujaman**, a frontend-focused fullstack developer.

The site is my portfolio today. It is also the home for a set of free AI learning tools for parents that I'm building into the site's content (see [Roadmap](#roadmap-ai-learning-tools-for-parents)).

## What's in this repo

| Area | Details |
| --- | --- |
| Portfolio | Hero, projects, about and contact sections, CV download, SEO (sitemap, robots, JSON-LD) |
| Contact form | `POST /api/contact`, which sends messages through Gmail with Nodemailer |
| AI layer | `POST /api/chat` streams Gemini responses and automatically falls back to the next model on quota or rate-limit errors |
| Quality | Strict TypeScript, ESLint, Bun tests, Husky pre-commit hook, Storybook |

### AI layer

The AI layer lives in [`app/lib/ai/`](app/lib/ai) and is built to be reused by every AI feature on the site:

- **`stream-with-fallback.ts`** tries each model in [`GEMINI_MODEL_FALLBACK_ORDER`](app/lib/constants.ts) in turn. A model is only selected after it returns its first chunk, so failures that appear on the first read can still fall back. The output is a pull-based stream, so a closed browser tab also stops the upstream request.
- **`messages.ts`** validates incoming conversations (roles, empty messages, size limits) before they reach the API.
- **`chat-handler.ts`** builds the route handler with injected dependencies, so it can be tested without a network connection or an API key. It also rejects cross-site browser requests.
- **`prompts.ts`** keeps one system prompt per feature.

## Roadmap: AI learning tools for parents

Parents who want to support their children's learning at home have scattered options. Printable sketches and worksheets are spread across many sites, rarely match what children study at school, and general AI chatbots expect parents to know how to write prompts.

I'm building two tools that will live **inside the articles on this site**, not in a separate app:

1. **Sketch templates.** A parent describes what their child likes or is learning about, and gets outline drawings to color, trace or finish.
2. **School materials.** A parent picks a topic and grade level, and gets short explanations, worksheets and practice questions ready to print.

A parent reading a post about fractions, for example, can generate a matching worksheet on the same page and print it. There are no accounts to create and no prompts to write.

- [x] Reusable AI layer with streaming, model fallback and input validation
- [ ] School materials generator (topic + grade level → printable worksheet)
- [ ] Sketch template generator (description → printable outline drawing)
- [ ] Embed both tools in article pages
- [ ] Rate limiting before public launch

## Getting started

Requirements: [Bun](https://bun.sh) 1.x (or Node.js 20+).

```bash
bun install
cp .env.example .env.local   # then fill in the values
bun dev                      # http://localhost:3000
```

| Variable | Used by |
| --- | --- |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Contact form |
| `GEMINI_API_KEY` | AI features (`/api/chat` returns 503 when it is missing) |

## Scripts

| Command | What it does |
| --- | --- |
| `bun dev` | Start the dev server |
| `bun run build` | Production build |
| `bun run lint` | ESLint |
| `bun test` | Unit tests in `test/` |
| `bun run storybook` | Storybook on port 6006 |

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, HeroUI, GSAP / Motion / Lenis for animation, Google Gen AI SDK (Gemini), deployed on Vercel.

## Contact

- Website: [badrudev.vercel.app](https://badrudev.vercel.app)
- LinkedIn: [Mohammad Badrujaman](https://www.linkedin.com/in/mohammad-badrujaman-784278259/)
- GitHub: [@badru9](https://github.com/badru9)
