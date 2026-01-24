

// testOpenAI.js

const { OPENAI_API_KEY } = require('./config'); // our centralized env
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

async function test() {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: "Hello! Can you test if the API works?" },
      ],
    });

    console.log("OpenAI Response:", response.choices[0].message.content);
  } catch (error) {
    console.error("Error:", error);
  }
}

test();
