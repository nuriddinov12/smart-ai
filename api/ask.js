
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Faqat POST so‘rovi mumkin."
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "API kalit sozlanmagan."
      });
    }

    const message = req.body?.message;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Savol bo‘sh bo‘lmasligi kerak."
      });
    }

    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: "Sen SMART AI nomli ta'limiy yordamchisan. O'zbek yoki ingliz tilida aniq, tushunarli va yoshga mos javob ber. Maktab fanlarini bosqichma-bosqich tushuntir. Formulalar, ta'riflar va misollarni to'g'ri yoz. Javoblarni tartibli va ixcham ber."
          }]
        },
        contents: [{
          role: "user",
          parts: [{ text: message.trim() }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1200
        }
      })
    });

    const result = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: "Gemini xizmatida xatolik yuz berdi."
      });
    }

    const parts = result?.candidates?.[0]?.content?.parts;

    if (!parts?.length) {
      return res.status(502).json({
        error: "Gemini javob qaytarmadi."
      });
    }

    const reply = parts
      .map(part => part.text || "")
      .join("")
      .trim();

    return res.status(200).json({ reply });

  } catch (error) {
    return res.status(500).json({
      error: "Serverda xatolik yuz berdi."
    });
  }
};
