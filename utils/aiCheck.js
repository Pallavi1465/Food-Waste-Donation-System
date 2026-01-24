import OpenAI from "openai";
import fs from "fs";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function checkFoodPhoto(imagePath) {
  const imageBuffer = fs.readFileSync(imagePath);

  const response = await openai.responses.create({
    model: "gpt-4.1-mini",
    input: [
      {
        role: "user",
        content: [
          { type: "input_text", text: "Check if this food is safe to eat." },
          { type: "input_image", image: imageBuffer }
        ]
      }
    ]
  });

  return response.output_text; // e.g., "Safe to eat" or "Unsafe"
}
