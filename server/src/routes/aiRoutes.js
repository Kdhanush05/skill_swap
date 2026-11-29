
const express = require("express");
const multer = require("multer");
const { PDFParse } = require("pdf-parse");

const router = express.Router();

const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");
const generateAIResponse = require("../services/aiService");

const hasAIProvider = () =>
  Boolean(process.env.GEMINI_API_KEY || process.env.XAI_API_KEY);

const missingAIProviderMessage =
  "AI summarization is not configured. Add GEMINI_API_KEY or XAI_API_KEY to server/.env, then restart the server.";

// Store uploaded PDFs temporarily in memory
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are allowed."));
    }

    cb(null, true);
  },
});

// Handle PDF upload errors
const handlePdfUpload = (req, res, next) => {
  upload.single("pdf")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next();
  });
};

// Create summary using Gemini or Grok
const createSummary = async (text) => {
  const prompt = `
    You are an expert learning assistant for students.

    Summarize the following learning material.

    Provide:
    1. A simple summary.
    2. Five important key points.
    3. Important concepts explained simply.
    4. Three practice questions.

    Use clear, beginner-friendly language.

    Learning material:
    ${text}
  `;

  return await generateAIResponse(prompt);
};

// 1. Summarize pasted text
router.post("/summarize", verifyFirebaseToken, async (req, res) => {
  try {
    const { text } = req.body || {};

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide text to summarize.",
      });
    }

    if (!hasAIProvider()) {
      return res.status(503).json({
        success: false,
        message: missingAIProviderMessage,
      });
    }

    if (text.length > 50000) {
      return res.status(400).json({
        success: false,
        message: "Text is too long. Maximum 50,000 characters.",
      });
    }

    const result = await createSummary(text);

    res.status(200).json(result);
  } catch (error) {
    console.error("AI summarization error:", error.message);

    res.status(502).json({
      success: false,
      message: "The configured AI provider could not generate a summary. Check the server logs and provider API key.",
    });
  }
});

// 2. Upload and summarize PDF
router.post(
  "/summarize-pdf",
  verifyFirebaseToken,
  handlePdfUpload,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please upload a PDF file.",
        });
      }

      // Check that the uploaded file really has a PDF signature
      if (req.file.buffer.subarray(0, 5).toString() !== "%PDF-") {
        return res.status(400).json({
          success: false,
          message: "Invalid PDF file.",
        });
      }

      if (!hasAIProvider()) {
        return res.status(503).json({
          success: false,
          message: missingAIProviderMessage,
        });
      }

      let extractedText;
      let parser;
      try {
        parser = new PDFParse({ data: req.file.buffer });
        const pdfData = await parser.getText();
        extractedText = typeof pdfData.text === "string" ? pdfData.text.trim() : "";
      } catch (error) {
        console.error("PDF extraction error:", error);
        return res.status(422).json({
          success: false,
          message: "Could not read this PDF. Try a valid, text-based PDF file.",
        });
      } finally {
        if (parser) {
          try {
            await parser.destroy();
          } catch (error) {
            console.warn("PDF parser cleanup warning:", error.message);
          }
        }
      }

      if (!extractedText) {
        return res.status(400).json({
          success: false,
          message: "No readable text found in this PDF.",
        });
      }

      if (extractedText.length > 50000) {
        return res.status(400).json({
          success: false,
          message: "PDF text is too long. Maximum 50,000 characters.",
        });
      }

      try {
        const result = await createSummary(extractedText);

        return res.status(200).json({
          ...result,
          fileName: req.file.originalname,
        });
      } catch (error) {
        console.error("PDF AI summarization error:", error.message);

        return res.status(502).json({
          success: false,
          message: "The PDF was read, but the AI provider could not generate a summary. Check the server logs and API key.",
        });
      }
    } catch (error) {
      console.error("PDF request error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to process this PDF request.",
      });
    }
  }
);

module.exports = router;
