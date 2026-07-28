# Agents From Scratch

Learning LangChain/LangGraph's agent primitives by rebuilding them one piece
at a time, rather than starting from a template.

## What's here

- **`index.ts`** — the smallest possible agent: one `calculator` tool
  (`add`/`subtract`/`multiply`/`divide`) wired to `createAgent` from
  `langchain`, backed by a `ChatOpenAI` model. Establishes the base
  loop before adding anything else.
- **`todo.ts`** / **`todo-tool.ts`** — a `write_todos` tool modeled on
  Claude Code's own todo-list pattern: structured task tracking
  (`pending` / `in_progress` / `completed`) that an agent can update as it
  works through a multi-step task, implemented as a LangGraph `Command`
  that patches agent state rather than returning a plain value.
- **`prompt.ts`** — the instructions given to the agent for when and how to
  use the todo tool (single in-progress task at a time, prune irrelevant
  items, etc.) — written as its own reusable prompt block, not inlined.
- **`file-agent.ts`** — reserved for a follow-up file-editing tool; not
  implemented yet.

## Running it

```bash
bun install
bun run index.ts
```

Requires `OPENAI_KEY` in the environment.

## Status

The calculator-tool agent and the todo-tracking tool both run end to end.
`file-agent.ts` is the planned next step (giving the agent a real
file-editing tool, not just arithmetic) and is currently empty.
