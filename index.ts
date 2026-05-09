// Step 1: Define tools and model


import { tool } from "@langchain/core/tools";
import { Annotation, Command } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import { createAgent, ToolMessage } from "langchain";
import * as z from "zod";

const model = new ChatOpenAI({
  apiKey : process.env.OPENAI_KEY,
  model: "gpt-5-nano",
  temperature: 1,
});


const CalcState = Annotation.Root({
  messages: Annotation<any[]>({
    reducer: (left, right) => left.concat(right),
    default: () => [],
  }),
  ops: Annotation<string[]>({
    reducer: (left, right) => left.concat(right),
    default: () => [],
  }),
});




// Define tools
const calculator = tool(({ a, b , ops} : {a : number , b : number , ops : "add" | "subtract" | "multiply" | "divide"}) =>  { 

  if( ops == "add") return a + b;
  else if ( ops == "divide") return a/b;
  else if (ops =="multiply") return a*b;
  else   if(ops == "subtract") return a-b;
   }
  , {
  name: "calculator",
  description: `Define a two-input calculator tool that returns precise answers.

    Arg:
        operation (str): The operation to perform ('add', 'subtract', 'multiply', 'divide').
        a (float or int): The first number.
        b (float or int): The second number.
        
    Returns:
        result (float or int): the result of the operation
    Example
        Divide: result   = a / b
        Subtract: result = a - b`,
  schema: z.object({
    a: z.number().describe("First number"),
    b: z.number().describe("Second number"),
    ops : z.enum(["add","subtract","multiply","divide"])
  }),
});



let SYSTEM_PROMPT = `You are a helpful arithmetic assistant who is an expert at using a calculator. 
Return all text as plain text without Markdown math delimiters.`



// const runToolNode = async (state: typeof CalcState.State) => {
//   const lastMessage = state.messages[state.messages.length - 1];
//   const toolCall = lastMessage?.tool_calls?.[0];

//   if (!toolCall) {
//     return {};
//   }

//   const { operation, a, b } = toolCall.args as {
//     operation: "add" | "subtract" | "multiply" | "divide";
//     a: number;
//     b: number;
//   };

//   const result =
//     operation === "add"
//       ? a + b
//       : operation === "subtract"
//       ? a - b
//       : operation === "multiply"
//       ? a * b
//       : b === 0
//       ? { error: "Division by zero is not allowed." }
//       : a / b;

//   return new Command({
//     update: {
//       ops: [`(${operation}, ${a}, ${b})`],
//       messages: [new ToolMessage(String(result), toolCall.id)],
//     },
//   });
// };



let tools = [calculator]


let agent = createAgent({
  model : model,
  tools : tools,
  systemPrompt : SYSTEM_PROMPT
})







let result1 = await agent.invoke(
    {
        "messages": [
            {
                "role": "human",
                "content": "Create an example of your own?",
            }
        ],
    }
)


console.log(JSON.stringify(result1.messages))









