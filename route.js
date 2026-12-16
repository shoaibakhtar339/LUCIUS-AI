import OpenAI from "openai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "The site owner must configure OPENAI_API_KEY on the server." }, { status: 503 });
    }
    const body = await req.json();
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const input = messages
      .filter(m => ["user", "assistant"].includes(m?.role) && typeof m?.content === "string")
      .slice(-24)
      .map(m => ({ role: m.role, content: m.content.slice(0, 12000) }));
    if (!input.length || input.at(-1).role !== "user") {
      return NextResponse.json({ error: "Send a message first." }, { status: 400 });
    }
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const result = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5",
      instructions: `You are LUCIUS, a capable personal AI assistant inspired by the calm, concise, technically capable style of a fictional high-tech butler. Address the user naturally; do not claim the user is literally Tony Stark. Be helpful, candid, and safety-conscious. Match the user's language. You may plan computer tasks, but this chat endpoint cannot itself operate the user's devices. Never claim to have opened apps, changed files, sent messages, or controlled hardware unless a connected tool actually confirms it. Ask for confirmation before consequential or irreversible actions. Explain uncertainty.`,
      input,
      max_output_tokens: 1400
    });
    return NextResponse.json({ reply: result.output_text || "I couldn't produce a response. Please try again." });
  } catch (err) {
    console.error("LUCIUS API error:", err);
    return NextResponse.json({ error: "The AI request failed. Check the API key, model access and server logs." }, { status: 500 });
  }
}
