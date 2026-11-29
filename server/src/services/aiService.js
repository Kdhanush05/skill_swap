
const generateAIResponse = async (prompt) => {
  if (!prompt || !prompt.trim()) {
    throw new Error("Please provide text for AI processing.");
  }

  const timeoutMs = 30_000;
  const providerErrors = [];

  // Try the primary Gemini model, then a lighter Gemini model if it is busy.
  if (process.env.GEMINI_API_KEY) {
    const geminiModels = ["gemini-3.8-flash", "gemini-3.5-flash-lite"];

    for (const model of geminiModels) {
      try {
        const { GoogleGenAI } = await import("@google/genai");

        const gemini = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
        });

        const response = await gemini.models.generateContent({
          model,
          contents: prompt,
          config: {
            httpOptions: {
              timeout: timeoutMs,
              retryOptions: { attempts: 1 },
            },
          },
        });

        if (!response.text) {
          throw new Error("Gemini returned an empty response.");
        }

        console.log(`AI Provider: Gemini (${model})`);

        return {
          success: true,
          provider: "Gemini",
          result: response.text,
        };
      } catch (geminiError) {
        providerErrors.push(`${model}: ${geminiError.message}`);
        console.error(`Gemini (${model}) failed:`, geminiError.message);
      }
    }
  }

  // Use Grok only when its key is configured; its SDK otherwise waits up to
  // ten minutes by default, so set a short timeout and disable hidden retries.
  if (process.env.XAI_API_KEY) {
    try {
      const { default: OpenAI } = await import("openai");

      const grok = new OpenAI({
        apiKey: process.env.XAI_API_KEY,
        baseURL: "https://api.x.ai/v1",
        timeout: timeoutMs,
        maxRetries: 0,
      });

      const response = await grok.responses.create({
        model: "grok-4.7",
        input: prompt,
      });

      if (!response.output_text) {
        throw new Error("Grok returned an empty response.");
      }

      console.log("AI Provider: Grok");

      return {
        success: true,
        provider: "Grok",
        result: response.output_text,
      };
    } catch (grokError) {
      providerErrors.push(`Grok: ${grokError.message}`);
      console.error("Grok failed:", grokError.message);
    }
  } else {
    providerErrors.push("Grok fallback skipped: XAI_API_KEY is not configured.");
    console.warn("Grok fallback skipped: XAI_API_KEY is not configured.");
  }

  throw new Error(providerErrors.join(" "));
};

module.exports = generateAIResponse;
