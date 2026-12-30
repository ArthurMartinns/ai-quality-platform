import Groq from "groq-sdk";
import "dotenv/config";

const apiKey = process.env.GROQ_API_KEY;
const model = process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile";

if (!apiKey) {
    throw new Error("GROQ_API_KEY e/ou GROQ_MODEL não foram definidas no arquivo .env");
}

export const groq = new Groq({ 
    apiKey
});

export { model };
