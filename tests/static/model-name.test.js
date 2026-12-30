"use strict";

/* The names shown for AI models (frontend/src/modelName.ts, which Node reads as it is). */

const test = require("node:test");
const assert = require("node:assert/strict");

const load = () => import("../../frontend/src/modelName.ts");

test("ids of the known families get a readable name", async () => {
  const { modelNames } = await load();
  const names = {
    "gemini-3.5-flash-lite": "Gemini 3.5 Flash Lite",
    "gemini-3.8-flash": "Gemini 3.8 Flash",
    "claude-haiku-4-5-20251001": "Claude Haiku 4.5",
    "claude-opus-4-8": "Claude Opus 4.8",
    "gpt-6-luna": "GPT-6 Luna",
    "gpt-4o-mini": "GPT-4o Mini",
    "openai/gpt-oss-20b": "GPT-OSS 20B",
    "llama-3.3-70b-versatile": "Llama 3.3 70B Versatile",
    "llama3.2": "Llama 3.2",
    "llama3.1:8b": "Llama 3.1 8B",
    "mistral:latest": "Mistral",
    "qwen2.5": "Qwen 2.5",
  };
  assert.deepEqual(modelNames(Object.keys(names)), Object.values(names));
});

test("anything else keeps its id", async () => {
  const { modelNames } = await load();
  const ids = ["gemini-3.5-flash-001", "gpt-7-something", "claude-new", "moonshotai/kimi-k2-instruct", "my-own-model", "gpt-4-0613"];
  assert.deepEqual(modelNames(ids), ids);
});

test("two versions of one model are told apart", async () => {
  const { modelNames } = await load();
  assert.deepEqual(modelNames(["gpt-5", "gpt-5-2025-08-07", "llama3.2", "llama3.2:latest"]), [
    "GPT-5", "GPT-5 (2025-08-07)", "llama3.2", "llama3.2:latest",
  ]);
});
