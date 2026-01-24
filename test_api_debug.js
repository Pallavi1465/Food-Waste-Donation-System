var fs = require('fs');
var { OpenAI } = require('openai');
require('dotenv').config();

console.log("Testing OpenAI API...");

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function test() {
    try {
        const response = await client.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: "Say hello!" }],
        });
        console.log("Success:", response.choices[0].message.content);
    } catch (error) {
        console.error("Error:", error);
    }
}

test();
