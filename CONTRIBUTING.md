# Contributing to Navix

Thanks for your interest! Contributions, issues and feature requests are welcome.

## Getting started
```bash
git clone https://github.com/YOUR_USERNAME/navix-web.git
cd navix-web
npm install
cp .env.example .env.local   # optional: add GOOGLE_MAPS_API_KEY
npm run dev                  # http://localhost:5000
```

## Workflow
1. Fork the repo and create a branch: `git checkout -b feat/my-change`
2. Make your change, keeping the existing code style (TypeScript, Tailwind utility classes, shadcn/ui primitives in `components/ui`)
3. Make sure `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` all pass
4. Use [Conventional Commits](https://www.conventionalcommits.org/) — e.g. `feat: add metro fare breakdown`, `fix: handle empty search results`
5. Open a pull request using the PR template

## Good first issues
See the **Roadmap** section of the README — road-following routes via the existing Directions proxy, translating the remaining pages and E2E tests are all great starting points.
