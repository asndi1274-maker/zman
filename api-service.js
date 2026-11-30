const API_STORAGE_KEY = "zamanzan_api_config_v1";

const DEFAULT_API_CONFIG = {
  provider: "gemini",
  apiKey: "",
  model: "gemini-2.5-flash",
  endpoint: "https://api.openai.com/v1/chat/completions"
};

window.ZamanzanAPI = {
  getConfig() {
    try {
      const raw = localStorage.getItem(API_STORAGE_KEY);
      if (!raw) return { ...DEFAULT_API_CONFIG };
      return { ...DEFAULT_API_CONFIG, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_API_CONFIG };
    }
  },

  saveConfig(cfg) {
    const clean = {
      provider: cfg.provider === "openai" ? "openai" : "gemini",
      apiKey: (cfg.apiKey || "").trim(),
      model: (cfg.model || "gemini-2.5-flash").trim(),
      endpoint: (cfg.endpoint || "https://api.openai.com/v1/chat/completions").trim()
    };
    localStorage.setItem(API_STORAGE_KEY, JSON.stringify(clean));
    return clean;
  },

  clearConfig() {
    localStorage.removeItem(API_STORAGE_KEY);
    return { ...DEFAULT_API_CONFIG };
  },

  hasKey() {
    return Boolean(this.getConfig().apiKey);
  },

  async callModel({ prompt, systemInstruction = "", inlineBase64 = null, mimeType = "" }) {
    const cfg = this.getConfig();
    if (!cfg.apiKey) {
      throw new Error("NO_API_KEY");
    }

    if (cfg.provider === "gemini") {
      const modelName = cfg.model || "gemini-2.5-flash";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
      const parts = [];
      if (inlineBase64 && mimeType) {
        parts.push({ inlineData: { data: inlineBase64, mimeType } });
      }
      parts.push({ text: prompt });

      const body = {
        contents: [{ role: "user", parts }]
      };
      if (systemInstruction) {
        body.systemInstruction = { parts: [{ text: systemInstruction }] };
      }

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || `HTTP ${res.status}`);
      }
      const text = data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim();
      if (!text) throw new Error("بەرسڤەکێ ڤالا ژ APIـێ هات.");
      return text;
    }

    // OpenAI-compatible endpoint
    const messages = [];
    if (systemInstruction) {
      messages.push({ role: "system", content: systemInstruction });
    }
    messages.push({ role: "user", content: prompt });

    const res = await fetch(cfg.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${cfg.apiKey}`
      },
      body: JSON.stringify({
        model: cfg.model || "gpt-4o-mini",
        messages
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || `HTTP ${res.status}`);
    }
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("بەرسڤەکێ ڤالا ژ Endpointـێ هات.");
    return text;
  },

  async translateToBadini(text, sourceLang = "auto") {
    const systemPrompt =
      "You are an expert translator into Badini Kurdish (کوردی بادینی / Behdini). " +
      "Translate accurately, naturally, and smoothly into Badini Kurdish using Arabic script. " +
      "Return ONLY the translated Badini Kurdish text without extra notes.";

    if (!this.hasKey()) {
      return this.demoTranslate(text, sourceLang);
    }

    const userPrompt =
      sourceLang === "auto"
        ? `Translate the following text into Badini Kurdish (کوردی بادینی):

${text}`
        : `Translate from ${sourceLang} into Badini Kurdish (کوردی بادینی):

${text}`;

    return await this.callModel({ prompt: userPrompt, systemInstruction: systemPrompt });
  },

  async processAudioToBadini({ base64Audio, mimeType }) {
    if (!this.hasKey()) {
      return {
        transcript: "دەنگ ب شێوەیێ تاقیکرنەوێ (Demo) هاتە وەرگرتن.",
        badini: "دەنگێ تە ب سەرکەفتی هاتە وەرگرتن؛ ژ بۆ وەرگێڕانا زیندی یا تۆمارێن دەنگی، کلیلێ Gemini API د ڕێکخستنان دا دابنێ."
      };
    }

    const raw = await this.callModel({
      inlineBase64: base64Audio,
      mimeType: mimeType || "audio/webm",
      systemInstruction:
        "Listen carefully to the audio. First transcribe what was spoken, then translate it naturally into Badini Kurdish (کوردی بادینی).",
      prompt:
        'Respond strictly in this format:
TRANSCRIPT: <spoken text>
BADINI: <Badini Kurdish translation>'
    });

    const tMatch = raw.match(/TRANSCRIPT:\s*([\s\S]*?)(?=
BADINI:|$)/i);
    const bMatch = raw.match(/BADINI:\s*([\s\S]*)/i);
    return {
      transcript: tMatch ? tMatch[1].trim() : raw,
      badini: bMatch ? bMatch[1].trim() : raw
    };
  },

  async processImageToBadini({ base64Image, mimeType }) {
    if (!this.hasKey()) {
      return {
        extracted: "Welcome to Zamanzan — Smart Language & Translation Studio.",
        badini: "بخێرهاتی بۆ زمانزان — ستۆدیۆیا زیرەک یا زمان و وەرگێڕانێ ب کوردی (بادینی)."
      };
    }

    const raw = await this.callModel({
      inlineBase64: base64Image,
      mimeType: mimeType || "image/png",
      systemInstruction:
        "You are a precision OCR and Badini Kurdish (کوردی بادینی) translator.",
      prompt:
        'Extract all text visible in the image, then translate it into natural Badini Kurdish.
Format:
EXTRACTED: <text in image>
BADINI: <Badini Kurdish translation>'
    });

    const eMatch = raw.match(/EXTRACTED:\s*([\s\S]*?)(?=
BADINI:|$)/i);
    const bMatch = raw.match(/BADINI:\s*([\s\S]*)/i);
    return {
      extracted: eMatch ? eMatch[1].trim() : raw,
      badini: bMatch ? bMatch[1].trim() : raw
    };
  },

  async lookupDictionary(query) {
    const q = query.trim();
    if (!this.hasKey()) {
      const localMatches = (window.BADINI_DICTIONARY || []).filter(
        (item) =>
          item.word.includes(q) ||
          item.meaning.includes(q) ||
          item.translit.toLowerCase().includes(q.toLowerCase())
      );
      return localMatches.length ? localMatches : (window.BADINI_DICTIONARY || []).slice(0, 3);
    }

    const jsonText = await this.callModel({
      systemInstruction:
        "You are a Badini Kurdish lexicographer. Return a JSON array of up to 4 dictionary entries matching the user query.",
      prompt:
        `Query: "${q}". Return ONLY valid JSON array with keys: word, translit, pos, meaning, example (all clear and in Badini Kurdish).`
    });

    try {
      const cleaned = jsonText.replace(/```json|```/gi, "").trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch {
      // Fallback card if non-JSON text returned
    }

    return [
      {
        word: q,
        translit: "Badini Entry",
        pos: "پەیڤ / دەربڕین",
        meaning: jsonText,
        example: `نموونە بۆ «${q}» د ئاخفتنا رۆژانە یا بادینی دا.`
      }
    ];
  },

  demoTranslate(text, sourceLang) {
    const clean = text.trim();
    const map = {
      hello: "سلاڤ و ڕێز، چەوانی؟ هیڤی دکەم هەمی تشت ب باشی بن.",
      "good morning": "سپێدەیا تە باش، رۆژەکا خۆش و پڕی سەرکەفتنێ بۆ تە دخازم.",
      "thank you": "گەلەک سوپاس ژ بۆ هاریکاری و دلسۆزییا تە.",
      "i love kurdistan": "ئەز گەلەک حەز ژ کوردستانێ دکەم."
    };
    const lower = clean.toLowerCase();
    if (map[lower]) return map[lower];

    return `[وەرگێڕانا بادینی (${sourceLang === "auto" ? "خۆکار" : sourceLang})]: ${clean}

(تێبینی: بۆ وەرگێڕانا ڕاستەوخۆ یا هەر دەقەکێ نوو، کلیلێ APIـێ خۆ ژ دوگما «ڕێکخستنا API» ل سەری دابنێ.)`;
  }
};
