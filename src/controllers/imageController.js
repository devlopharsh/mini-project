const fs = require("fs");
const path = require("path");
const multer = require("multer");
const OpenAI = require("openai");
const sanitizeResponse = require("../utils/trimmer");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Multer config
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error("Only image files are allowed!"));
  },
}).single("image");

exports.analyzeImage = (req, res) => {
  upload(req, res, async (err) => {
    if (err)
      return res.status(400).json({ success: false, error: err.message });
    if (!req.file)
      return res
        .status(400)
        .json({ success: false, error: "Image file is required" });

    try {
      const imagePath = req.file.path;
      const customQuestion = req.body.question || "";

      const base64Image = fs.readFileSync(imagePath).toString("base64");
      const prompt = customQuestion
        ? `You are EcoMind, a waste management expert. Answer this question about the image: ${customQuestion}.`
        : `You are EcoMind, a recycling expert. Analyze this image and identify:
- What the waste item is
- Its category (recyclable, compostable, hazardous, or general waste)
- Recycling or disposal instructions
- Eco-friendly tips`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`,
                },
              },
            ],
          },
        ],
      });

      let text = completion.choices[0].message.content;
      text = sanitizeResponse(text);

      fs.unlinkSync(imagePath);

      res.json({
        success: true,
        response: text,
        filename: req.file.originalname,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Image Analysis Error:", error);
      if (req.file && fs.existsSync(req.file.path))
        fs.unlinkSync(req.file.path);
      res
        .status(500)
        .json({
          success: false,
          error: "Failed to analyze image",
          details: error.message,
        });
    }
  });
};
