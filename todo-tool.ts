import { Command } from "@langchain/langgraph";
import { tool, ToolMessage, type Todo } from "langchain";
import * as z from "zod";
import type { DeepAgentState } from "./todo";

export const writeTodos = tool(
  async ({ todos }: { todos: Todo[] }, config: { toolCallId: string }) => {
    return new Command({
      update: {
        todos,
        messages: [
          new ToolMessage(`Updated todo list to ${JSON.stringify(todos)}`, config.toolCallId),
        ],
      },
    });
  },
  {
    name: "write_todos",
    description: `Create or update the agent's TODO list for task planning and tracking.

    Args:
        todos: List of Todo items with content and status
        tool_call_id: Tool call identifier for message response

    Returns:
        Command to update agent state with new TODO list
    `,
    schema: z.object({
      todos: z.array(
        z.object({
          content: z.string(),
          status: z.enum(["pending", "in_progress", "completed"]),
        })
      ),
    }),
  }
);

export const readTodos = tool(
  async (_args: {}, config: { state: typeof DeepAgentState.State; toolCallId: string }) => {
    const todos = config.state.todos ?? [];

    if (!todos.length) {
      return "No todos currently in the list.";
    }

    const statusEmoji: Record<Todo["status"], string> = {
      pending: "⏳",
      in_progress: "🔄",
      completed: "✅",
    };

    return todos
      .map((todo, i) => `${i + 1}. ${statusEmoji[todo.status]} ${todo.content} (${todo.status})`)
      .join("\n");
  },
  {
    name: "read_todos",
    description: `Read the current TODO list from the agent state.

    This tool allows the agent to retrieve and review the current TODO list
    to stay focused on remaining tasks and track progress through complex workflows.

    Args:
        state: Injected agent state containing the current TODO list
        tool_call_id: Injected tool call identifier for message tracking

    Returns:
        Formatted string representation of the current TODO list`,
    schema: z.object({}),
  }
);