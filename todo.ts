

import { tool } from "@langchain/core/tools";
import { Annotation, Command } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import { createAgent, ToolMessage } from "langchain";
import * as z from "zod";
import { readTodos, writeTodos } from "./todo-tool";
import { TODO_USAGE_INSTRUCTIONS } from "./prompt";


export type Todo = {
  content: string;
  status: "pending" | "in_progress" | "completed";
};


// Step 1: Define tools and model



const model = new ChatOpenAI({
  apiKey : process.env.OPENAI_KEY,
  model: "gpt-5-nano",
  temperature: 1,
});


const fileReducer = (
  left: Record<string, string> | undefined,
  right: Record<string, string> | undefined
) => {
  if (left == null) return right;
  if (right == null) return left;
  return { ...left, ...right };
};




export const DeepAgentState = Annotation.Root({
  // inherited agent message state can be included here if you need it
  messages: Annotation<any[]>({
    reducer: (left, right) => left.concat(right),
    default: () => [],
  }),

  todos: Annotation<Todo[]>({
  reducer: (_left, right) => right,
  default: () => [],
}),

  files: Annotation<Record<string, string> | undefined>({
    reducer: fileReducer,
    default: () => undefined,
  }),
});



// Mock search result
const search_result = `The Model Context Protocol (MCP) is an open standard protocol developed 
by Anthropic to enable seamless integration between AI models and external systems like 
tools, databases, and other services. It acts as a standardized communication layer, 
allowing AI models to access and utilize data from various sources in a consistent and 
efficient manner. Essentially, MCP simplifies the process of connecting AI assistants 
to external services by providing a unified language for data exchange. `



const web_search = tool(({query} : { query : string}) =>  search_result, {
    name : "web_search",
    description : `Search the web for information on a specific topic.

    This tool performs web searches and returns relevant results
    for the given query. Use this when you need to gather information from
    the internet about any topic.

    Args:
        query: The search query string. Be specific and clear about what
               information you're looking for.

    Returns:
        Search results from search engine.

    Example:
        web_search("machine learning applications in healthcare")`,
    schema : z.object({
        query : z.string()
    })
})















let tools = [writeTodos , readTodos , web_search]


const SIMPLE_RESEARCH_INSTRUCTIONS = `IMPORTANT: Just make a single call to the web_search tool and use the result provided by the tool to answer the user's question.`

let agent = createAgent({
  model : model,
  tools : tools,
  systemPrompt : TODO_USAGE_INSTRUCTIONS + "\n" + "=".repeat(80) + "\n" + SIMPLE_RESEARCH_INSTRUCTIONS,
  
  stateSchema : DeepAgentState
})







let result1 = await agent.invoke(
    {
        "messages": [
            {
                "role": "human",
                "content": "Give me a short summary of the Model Context Protocol (MCP)",
            }
        ],
        todos : []
    }
)


console.log(JSON.stringify(result1.messages))









