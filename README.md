# all-chat

<!-- Add your screenshot/banner below. Drop the file in docs/ and update the path. -->
<p align="center">
<img width="1903" height="926" alt="image" src="https://github.com/user-attachments/assets/b5936ec3-0a5b-49ce-815b-6590ddea43a3" />
</p>

**All Chat** is a web-based chat app. A React
frontend talks to an Express API that streams responses from Google Gemini,
with user data stored in SQLite via Drizzle. It's a TypeScript monorepo.

## Structure

```
all-chat/
├── apps/
│   ├── web/       # React + TanStack Router frontend (AI chat at /ai)
│   └── server/    # Express API (/ai streaming, /users)
└── packages/
    ├── db/        # Drizzle schema & migrations (user table)
    └── ui/        # Shared shadcn/ui components
```

## Getting Started

```bash
pnpm install     # install dependencies
pnpm run db:push # apply the schema to the database
pnpm run dev     # start web + server
```

- Web: http://localhost:3000
- API: http://localhost:8000

## Tech Stack

TypeScript · React · TanStack Router · Express · Drizzle ORM · SQLite · TailwindCSS · shadcn/ui

Scaffolded with [Better-T-Stack](https://github.com/AmanVarshney01/create-better-t-stack).
