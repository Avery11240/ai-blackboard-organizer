import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';

console.log("Starting server...");

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post("/parse-syllabus", async (req, res) => {
  try {
    const { text } = req.body;

    // Debug logging
    console.log("Text received from frontend:", text);
    console.log("OpenAI key loaded:", process.env.OPENAI_API_KEY?.slice(0, 8) + "…");

    if (!text) {
      return res.status(400).send("No text received from frontend");
    }

    const prompt = `
      Extract only class work, assignments, readings, or tasks from this syllabus text. 
      Ignore introductions, policies, and other explanations. Format each item as a separate line.

      Syllabus Text:
      ${text}
    `;

    console.log("Prompt sent to OpenAI:", prompt);

    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt }],
      temperature: 0,
    });

    console.log("OpenAI response:", response.choices[0].message.content);

    res.json({ result: response.choices[0].message.content });
  } catch (error) {
    console.error("Error in /parse-syllabus:", error);
    res.status(500).send("Failed to extract class work. Check console for details.");
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
