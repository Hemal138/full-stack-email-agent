import "dotenv/config";

import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";

import { ChatMistralAI } from "@langchain/mistralai";

import { HumanMessage } from "@langchain/core/messages";

import { tool } from "@langchain/core/tools";

import { createReactAgent } from "@langchain/langgraph/prebuilt";

import * as z from "zod";

import { sendEmail } from "./main.service.js";

// ================= EMAIL TOOL =================

const emailTool = tool(
  async ({ to, subject, html }) => {
    return await sendEmail({ to, subject, html });
  },
  {
    name: "emailTool",

    description: "Use this tool whenever the user wants to send an email.",

    schema: z.object({
      to: z.string().email().describe("Recipient email address"),
      subject: z.string().describe("Subject of the email"),
      html: z.string().describe("HTML body of the email"),
    }),
  },
);

// ================= MODEL =================

const model = new ChatMistralAI({
  model: "mistral-small-latest",
  apiKey: process.env.MISTRAL_API_KEY,
  temperature: 0.7,
});

// ================= AGENT =================

const agent = createReactAgent({
  llm: model,
  tools: [emailTool],
});

// ================= READLINE =================

const rl = readline.createInterface({
  input,
  output,
});

console.log("\n🤖 AI Email Assistant Started...\n");
console.log("Type 'exit' to quit.\n");

// ================= CHAT LOOP =================

const messages = [];

while (true) {
  try {                                  // ansi lerminal code
    const userInput = await rl.question("\x1b[32mYou:\x1b[0m ");

    // Exit
    if (
      userInput.toLowerCase() === "exit" ||
      userInput.toLowerCase() === "quit"
    ) {
      console.log("\n👋 Goodbye!\n");
      process.exit(0);
    }

    // Add user message
    messages.push(new HumanMessage(userInput));

    // Invoke agent
    const response = await agent.invoke({
      messages,
    });

    // Get final response
    const finalMessage = response.messages[response.messages.length - 1];
    
    // Save assistant response
    messages.push(finalMessage);

    // Print assistant message
    console.log(`\n\x1b[34mAI:\x1b[0m ${finalMessage.content}\n`);
  } catch (error) {
    console.error("\n❌ Error:\n", error);
  }
}
