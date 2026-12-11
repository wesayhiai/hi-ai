# HI AI

Your skills, supported by AI: a free, multilingual guide and plan builder for using AI in your work. Static
site (Vite) on Netlify, plus two functions: `/api/assist` is the plan page's assistant, which asks a question or two
and writes a plan, and `/api/status` tells each page whether it is on.

```bash
npm install
npm test          # engine, the plan page and its assistant (against a fake Claude), counts, prototype parity, ads, images and local editions
npm run build     # dist/
npm run links     # check every outside link
```

See [CLAUDE.md](CLAUDE.md) for how it fits together, the guards on the AI plan, and what's still open.
