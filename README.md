# mastra-assistan-ui-example

Bun workspace with a [Mastra](https://mastra.ai) agent and an [assistant-ui](https://www.assistant-ui.com/) Vite chat app.

```text
apps/
  mastra/   Mastra agent, memory, workspace tools, Studio on :4111
  web/      assistant-ui chat (threads, reasoning, tools) on Vite
```

## Get started

```shell
cd mastra-assistan-ui-example
cp apps/mastra/.env.example apps/mastra/.env
# set OPENAI_API_KEY and/or OPENROUTER_API_KEY in apps/mastra/.env
bun install
bun run dev
```

- Chat UI: [http://localhost:5173](http://localhost:5173)
- Mastra Studio: [http://localhost:4111](http://localhost:4111)

`bun run dev` starts both workspaces. Use `bun run dev:web` or `bun run dev:mastra` to run one at a time.

The Vite app proxies `/chat` and `/api` to Mastra on port 4111.

## Packages

- `apps/mastra` — agent, observational memory, workspace tools, `chatRoute({ sendReasoning: true })`
- `apps/web` — assistant-ui thread list, grouped tool calls, reasoning, auto-scroll
