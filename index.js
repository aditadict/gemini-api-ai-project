import "dotenv/config";

import { GoogleGenAI } from "@google/genai";
import express from "express";
import multer from "multer";
import fs from "fs/promises";

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = "gemini-2.5-flash";

app.use(express.json());

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

app.post("/generate-text", async (req, res) => {
  const { prompt } = req.body;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    });
    const result =
      response.candidates?.[0]?.content?.parts?.[0]?.text || "No result";

    res.status(200).json({ result: result });
  } catch (error) {
    console.error("Error generating text:", error);
    res.status(500).json({ error: "Failed to generate text" });
  }
});

app.post("/generate-from-image", upload.single("image"), async (req, res) => {
  const { prompt } = req.body;

  const base64Image = req.file.buffer.toString("base64");
  console.log(req.file);

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: base64Image,
                mimeType: req.file.mimetype,
              },
            },
          ],
        },
      ],
    });

    const result =
      response.candidates?.[0]?.content?.parts?.[0]?.text || "No result";

    res.status(200).json({ result: result });
  } catch (error) {
    console.error("Error generating content from image:", error);
    res.status(500).json({ error: "Failed to generate content from image" });
  }
});

app.post("/generate-from-document", upload.any(), async (req, res) => {
  console.log("FILES:", req.files);

  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: "No document uploaded" });
  }

  const file = req.files[0];
  const base64Document = file.buffer.toString("base64");

  const { prompt } = req.body;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt ?? "Tolong rangkumkan dokumen berikut:" },
            {
              inlineData: {
                data: base64Document,
                mimeType: file.mimetype,
              },
            },
          ],
        },
      ],
    });

    const result =
      response.candidates?.[0]?.content?.parts?.[0]?.text || "No result";

    res.json({ result });
  } catch (error) {
    console.error("Error generating content from document:", error);
    res.status(500).json({ error: "Failed to generate content from document" });
  }
});

app.post("/generate-from-audio", upload.single("audio"), async (req, res) => {
  console.log("FILE:", req.file);

  if (!req.file) {
    return res.status(400).json({ error: "No audio file uploaded" });
  }

  const base64Audio = req.file.buffer.toString("base64");

  const { prompt } = req.body;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt ?? "Tolong transkripsikan audio berikut:" },
            {
              inlineData: {
                data: base64Audio,
                mimeType: req.file.mimetype,
              },
            },
          ],
        },
      ],
    });

    const result =
      response.candidates?.[0]?.content?.parts?.[0]?.text || "No result";

    res.json({ result });
  } catch (error) {
    console.error("Error generating content from audio:", error);
    res.status(500).json({ error: "Failed to generate content from audio" });
  }
});
