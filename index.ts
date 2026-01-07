import { ModelMessage, streamText, tool } from "ai";
import { openai } from "@ai-sdk/openai";
import "dotenv/config";
import { z } from "zod";
import * as readline from "node:readline/promises";

if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not set");
}

const terminal = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

const messages: ModelMessage[] = [];

async function main() {
    while (true) {
        const userInput = await terminal.question("You: ");

        messages.push({ role: "user", content: userInput });

        const result = streamText({
            model: openai("gpt-4o-mini"),
            messages,
            tools: {
                weather: tool({
                    description: "Get the weather in a location (fahrenheit)",
                    inputSchema: z.object({
                        location: z.string(),
                    }),
                    execute: async ({ location }) => {
                        return {
                            location,
                            temperature: Math.round(
                                Math.random() * (90 - 32) + 32,
                            ),
                        };
                    },
                }),
            },
        });

        let fullResponse = "";
        process.stdout.write("\nAssistant: ");

        for await (const delta of result.textStream) {
            fullResponse += delta;
            process.stdout.write(delta);
        }

        process.stdout.write("\n\n");
        messages.push({ role: "assistant", content: fullResponse });
    }
}

main().catch(console.error);
