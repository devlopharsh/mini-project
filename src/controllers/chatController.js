const OpenAI = require("openai");
const sanitizeResponse = require("../utils/trimmer");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

exports.chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res
        .status(400)
        .json({ success: false, error: "Message is required" });
    }

    // Topic filtering
    const offTopicKeywords = [
      "weather",
      "recipe",
      "sport",
      "movie",
      "programming",
      "health",
      "travel",
      "math",
      "history",
      "capital",
      "city",
    ];

    const messageLower = message.toLowerCase();
    const isOffTopic = offTopicKeywords.some((k) =>
      new RegExp(`\\b${k}\\b`, "i").test(messageLower)
    );

    const wasteKeywords = [
      "waste",
      "recycle",
      "compost",
      "trash",
      "garbage",
      "disposal",
      "plastic",
      "paper",
      "glass",
      "metal",
      "organic",
      "eco",
      "green",
      "sustainable",
    ];
    const hasWasteContext = wasteKeywords.some((k) => messageLower.includes(k));

    if (isOffTopic && !hasWasteContext) {
      return res.json({
        success: true,
        response:
          "I'm EcoMind, your waste management specialist. I can only help with recycling, composting, and proper waste disposal. Please ask me something about managing waste or protecting the environment!",
        timestamp: new Date().toISOString(),
      });
    }

    // OpenAI chat completion
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are EcoMind, a specialized AI assistant for waste management and recycling ONLY.
Rules:
- Only discuss recycling, composting, or waste management.
- Refuse unrelated questions with a fixed message.
- Use plain text, no markdown.`,
        },
        { role: "user", content: message },
      ],
      temperature: 0.3,
      max_tokens: 300,
    });

    let text = completion.choices[0].message.content;
    text = sanitizeResponse(text);

    res.json({
      success: true,
      response: text,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Chat Error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to process your request",
      details: error.message,
    });
  }
};
