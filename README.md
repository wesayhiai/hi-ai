# HI AI

Your skills, supported by AI: a free, multilingual guide and plan builder for using AI in your work. Static
site (Vite) on Netlify, plus three functions: `/api/situation` reads the home page's "What's your situation?" box,
`/api/plan` writes the optional AI starter plan, and `/api/status` tells each page whether those are on.

```bash
npm install
npm test          # engine, situation box, both APIs (against a fake Claude), prototype parity, ads, images and local editions
npm run build     # dist/
npm run links     # check every outside link
```

See [CLAUDE.md](CLAUDE.md) for how it fits together, the guards on the AI plan, and what's still open.
