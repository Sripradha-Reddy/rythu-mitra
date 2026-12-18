
import express from "express";
import multer from "multer";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ------------------------------------
// 1. GEMINI CONFIGURATION
// ------------------------------------

const API_KEY = process.env.GEMINI_API_KEY;

const MODEL =
    process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const ai = API_KEY
    ? new GoogleGenAI({ apiKey: API_KEY })
    : null;

// ------------------------------------
// 2. IMAGE UPLOAD CONFIGURATION
// ------------------------------------

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, callback) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            callback(null, true);
        } else {
            callback(
                new Error("Only JPG, PNG and WEBP images are allowed.")
            );
        }
    }
});

// ------------------------------------
// 3. SERVE WEBSITE FILES
// ------------------------------------

app.use(express.static(__dirname));

// ------------------------------------
// 4. SERVER STATUS
// ------------------------------------

app.get("/api/status", (req, res) => {
    res.json({
        server: "running",
        apiKeyPresent: Boolean(API_KEY),
        model: MODEL
    });
});

// ------------------------------------
// 5. FARMER QUESTION API
// ------------------------------------

app.post("/api/ask", upload.single("image"), async (req, res) => {
    try {
        if (!ai) {
            return res.status(500).json({
                error: "Gemini API key is missing. Check your .env file."
            });
        }

        const {
            language,
            crop,
            district,
            stage,
            question
        } = req.body;

        const image = req.file;

        // Check required details
        if (!crop || !district) {
            return res.status(400).json({
                error: "Please select a crop and district."
            });
        }

        if (!question?.trim() && !image) {
            return res.status(400).json({
                error: "Please enter a question or upload a crop image."
            });
        }

        // --------------------------------
        // 6. CREATE FARMING AI PROMPT
        // --------------------------------

        const selectedLanguage =
            language === "en" ? "English" : "Telugu";

        const prompt = `
You are Rythu Mitra, a helpful agricultural information assistant
for farmers in Andhra Pradesh, India.

FARMER DETAILS:
Crop: ${crop}
District: ${district}
Crop growth stage: ${stage || "Not specified"}
Farmer's question: ${question || "Please examine the uploaded crop photograph."}

LANGUAGE:
Respond in ${selectedLanguage}.
If Telugu is selected, use simple, natural Telugu that farmers
can easily understand.

YOUR RESPONSIBILITIES:
1. Understand the farmer's question.
2. Give practical, clear agricultural information.
3. If an image is provided, describe visible symptoms and possible causes.
4. Do not claim that a crop disease is confirmed from an image alone.
5. Explain what additional information may be needed.
6. Suggest safe, general preventive practices.
7. Do not invent pesticide names, chemical mixtures, or application dosages.
8. For pesticide or fertilizer use, recommend following the current
   product label and consulting the local agricultural officer,
   KVK or ANGRAU expert.
9. Consider the farmer's district in Andhra Pradesh.
10. If you are uncertain, clearly say so.

RESPONSE FORMAT:
1. సమస్య / Problem
2. సాధ్యమైన కారణాలు / Possible causes
3. చేయవలసినవి / Recommended steps
4. జాగ్రత్తలు / Precautions

Keep the answer easy to understand and useful for a farmer.
`;

        // --------------------------------
        // 7. PREPARE GEMINI CONTENT
        // --------------------------------

        const contents = [];

        contents.push({
            text: prompt
        });

        if (image) {
            contents.push({
                inlineData: {
                    mimeType: image.mimetype,
                    data: image.buffer.toString("base64")
                }
            });
        }

        // --------------------------------
        // 8. SEND REQUEST TO GEMINI
        // --------------------------------

        console.log("Sending farmer question to Gemini...");
        console.log("Selected model:", MODEL);

        const response = await ai.models.generateContent({
            model: MODEL,
            contents: contents
        });

        const answer = response.text;

        if (!answer) {
            return res.status(502).json({
                error: "Gemini did not return an answer. Please try again."
            });
        }

        console.log("Gemini response received successfully.");

        return res.json({
            success: true,
            answer: answer
        });

    } catch (error) {
        console.error("Gemini request failed:", error.message);

        const errorMessage = error.message || "";
        const errorStatus = error.status;

        if (
            errorMessage.includes("API_KEY_INVALID") ||
            errorMessage.includes("API key not valid")
        ) {
            return res.status(401).json({
                error: "Invalid Gemini API key. Please check your .env file."
            });
        }

        if (errorStatus === 404) {
            return res.status(404).json({
                error: "Gemini model not available. Check GEMINI_MODEL in .env."
            });
        }

        if (errorStatus === 503 || errorStatus === 429) {
            return res.status(errorStatus).json({
                error: "Gemini is temporarily busy or rate limited. Please try again later."
            });
        }

        return res.status(500).json({
            error: "Unable to get an AI response. Please try again."
        });
    }
});

// ------------------------------------
// 9. HANDLE UPLOAD ERRORS
// ------------------------------------

app.use((error, req, res, next) => {
    console.error("Server error:", error.message);

    if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                error: "Image must be smaller than 5 MB."
            });
        }
    }

    if (error.message.includes("Only JPG")) {
        return res.status(400).json({
            error: error.message
        });
    }

    res.status(500).json({
        error: "Something went wrong on the server."
    });
});

// ------------------------------------
// 10. START SERVER
// ------------------------------------

app.listen(PORT, () => {
    console.log("----------------------------------");
    console.log("🌱 Rythu Mitra server is running!");
    console.log(`Website: http://localhost:${PORT}`);
    console.log(`Gemini model: ${MODEL}`);
    console.log(`API key present: ${Boolean(API_KEY)}`);
    console.log("----------------------------------");
});
