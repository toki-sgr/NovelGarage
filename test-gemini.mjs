import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Manual env loading because we are running outside of Vite
try {
  const envConfig = dotenv.parse(fs.readFileSync('.env'));
  for (const k in envConfig) {
    process.env[k] = envConfig[k];
  }
} catch (e) {
  console.log("No .env file found or error reading it");
}

const key = process.env.VITE_GEMINI_API_KEY;

if (!key) {
  console.error("No API KEY found in VITE_GEMINI_API_KEY");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(key);

async function listModels() {
  try {
    console.log("Fetching available models...");
    // Direct REST call if SDK doesn't expose listModels easily in v0.x
    // But SDK usually has it? 
    // Actually, SDK `getGenerativeModel` is the main entry.
    // Let's rely on a direct fetch to the API to be 100% sure of what the raw API sees.
    
    // Using fetch
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
    const data = await response.json();
    
    if (data.models) {
        console.log("Writing models to models.json...");
        const validModels = data.models
            .filter(m => m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent"))
            .map(m => m.name);
        fs.writeFileSync('models.json', JSON.stringify(validModels, null, 2));
        console.log("Done.");
    } else {
        console.log("No models returned?", data);
    }
  } catch (error) {
    console.error("Error listing models:", error);
  }
}

listModels();
