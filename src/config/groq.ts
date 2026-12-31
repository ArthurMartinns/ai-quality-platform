import Groq from "groq-sdk";
import "dotenv/config";

const apiKey = process.env.GROQ_API_KEY;
const model = process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";

if (!apiKey?.trim()) {
    throw new Error("GROQ_API_KEY não foi definida no arquivo .env ou no ambiente.");
}

export const groq = new Groq({ 
    apiKey,
    timeout: 30_000,
    maxRetries: 2,
});

export { model };
