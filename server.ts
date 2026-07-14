import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Express
const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google GenAI on Server Side with proper User-Agent telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// --- API ROUTES ---

// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. Gemini AI Support Agent for Tickets
app.post("/api/gemini/chat-support", async (req, res) => {
  const { ticketSubject, userMessage, conversationHistory } = req.body;

  if (!userMessage) {
    return res.status(400).json({ error: "پیام کاربر خالی است." });
  }

  try {
    const formattedHistory = (conversationHistory || []).map((msg: any) => {
      const senderLabel = msg.sender === 'customer' ? 'کاربر' : 'پشتیبان';
      return `${senderLabel}: ${msg.text}`;
    }).join("\n");

    const systemInstruction = `تو یک کارشناس پشتیبانی بسیار دلسوز، مودب و باسابقه برای "فروشگاه بزرگ مدرن" (یک مارکت‌پلیس ایرانی شبیه به دیجی‌کالا) هستی.
وظیفه تو پاسخگویی به سوالات، تیکت‌ها و مشکلات کاربران به زبان فارسی روان، صمیمی و در عین حال کاملاً محترمانه است.
کاربر تیکتی با موضوع "${ticketSubject || 'پشتیبانی عمومی'}" ثبت کرده است.

تاریخچه گفتگوی اخیر:
${formattedHistory}

پیام جدید کاربر: "${userMessage}"

لطفاً راهنمایی‌های لازم را ارائه بده. اگر سوال در مورد سفارش است، بگو که کد رهگیری در بخش سفارشات حساب کاربری قرار می‌گیرد. اگر در مورد پرداخت است، فرآیند درگاه شبیه‌سازی‌شده را توضیح بده. جواب‌ها باید مختصر، شکیل و مستقیماً حلال مشکل کاربر باشند. از ایموجی‌های مناسب فارسی استفاده کن.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userMessage,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Gemini Support API Error:", error);
    res.status(500).json({ 
      reply: "متاسفانه در حال حاضر سیستم هوش مصنوعی پشتیبانی با ترافیک بالا مواجه است. لطفاً چند لحظه دیگر دوباره تلاش کنید یا منتظر پاسخ کارشناسان انسانی بمانید.",
      error: error.message 
    });
  }
});

// 3. Gemini AI Product Description Generator for Seller Panel
app.post("/api/gemini/generate-description", async (req, res) => {
  const { productName, category, keyFeatures } = req.body;

  if (!productName) {
    return res.status(400).json({ error: "نام محصول وارد نشده است." });
  }

  try {
    const prompt = `یک متن نقد و بررسی و توصیف جامع و جذاب فروشگاهی به زبان فارسی برای این محصول ایجاد کن:
نام محصول: ${productName}
دسته‌بندی: ${category || 'نامشخص'}
ویژگی‌های کلیدی: ${keyFeatures || 'کیفیت ساخت عالی، طراحی مدرن'}

متن تولید شده باید شامل بخش‌های زیر باشد:
۱. یک مقدمه جذاب و ترغیب‌کننده برای خریدار
۲. بررسی عمیق ویژگی‌ها و مزایای استفاده از آن
۳. نتیجه‌گیری کوتاه که چرا خرید این محصول از "فروشگاه بزرگ مدرن" بهترین انتخاب است.

لحن متن کاملاً حرفه‌ای، جذاب و متقاعدکننده باشد.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.8,
      },
    });

    res.json({ description: response.text });
  } catch (error: any) {
    console.error("Gemini Description Generator Error:", error);
    res.status(500).json({ 
      error: "خطا در برقراری ارتباط با هوش مصنوعی برای تولید توضیحات.", 
      details: error.message 
    });
  }
});

// --- VITE & STATIC FILES SETUP ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
