/**
 * Service to handle Google AI Studio Gemini API interactions
 */
class GeminiService {
  // ⚠️ REPLACE WITH YOUR ACTUAL GEMINI API KEY
  static API_KEY = "AIzaSyDHYoHNfHeY-udP6dwuRj8PqedR3fb2s4s";
  static API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

  /**
   * Calls the Gemini API
   * @param {Object} params
   * @param {string} params.prompt - The main user prompt
   * @param {string} [params.systemPrompt] - The system instructions
   * @param {string} [params.imageBase64] - Base64 encoded image data (without data:image/xxx;base64, prefix)
   * @param {string} [params.imageType] - The mime type of the image (e.g. image/jpeg)
   * @returns {Promise<{success: boolean, response?: string, error?: string}>}
   */
  static async generateContent({ prompt, systemPrompt, imageBase64, imageType }) {
    try {
      const payload = {
        contents: [
          {
            role: "user",
            parts: []
          }
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1500
        }
      };

      if (systemPrompt) {
        payload.systemInstruction = {
          parts: [{ text: systemPrompt }]
        };
      }

      if (prompt) {
        payload.contents[0].parts.push({ text: prompt });
      }

      if (imageBase64 && imageType) {
        payload.contents[0].parts.push({
          inlineData: {
            mimeType: imageType,
            data: imageBase64
          }
        });
      }

      const url = `${this.API_URL}?key=${this.API_KEY}`;
      
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle specific API errors
        if (response.status === 400 && data.error?.message?.includes('API key')) {
          throw new Error("Invalid API Key provided.");
        }
        if (response.status === 403) {
          throw new Error("API Key does not have permission or is invalid.");
        }
        throw new Error(data.error?.message || `API request failed with status ${response.status}`);
      }

      if (!data.candidates || data.candidates.length === 0 || !data.candidates[0].content?.parts?.length) {
        return { success: false, error: 'No valid response from AI' };
      }

      const rawText = data.candidates[0].content.parts[0].text;
      return { success: true, response: rawText };

    } catch (error) {
      console.error("Gemini API Error:", error);
      // Handle network errors like failed to fetch
      if (error instanceof TypeError && error.message.includes("fetch")) {
         return { success: false, error: "Network failure. Please check your connection." };
      }
      return { success: false, error: `API Error: ${error.message}` };
    }
  }
}

window.GeminiService = GeminiService;
