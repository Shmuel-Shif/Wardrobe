/**
 * ai.js — מודול זיהוי בגדים (מוכן לחיבור OpenAI)
 */

const AI_CONFIG = {
  /** מפתח API — הגדירי בעתיד */
  apiKey: '',
  /** מודל לזיהוי תמונות */
  model: 'gpt-4o',
  /** כתובת API */
  endpoint: 'https://api.openai.com/v1/chat/completions',
  /** הפעלת OpenAI אמיתי */
  useOpenAI: false,
  /** זמן המתנה מקסימלי (מ"ש) */
  timeout: 15000
};

/** מיפוי קטגוריות בעברית */
const CATEGORY_MAP = {
  shirt: 'חולצות',
  blouse: 'חולצות',
  top: 'חולצות',
  sweater: 'חולצות',
  pants: 'חצאיות',
  jeans: 'חצאיות',
  skirt: 'חצאיות',
  dress: 'שמלות',
  shoes: 'נעליים',
  heels: 'נעליים',
  bag: 'תיקים',
  accessory: 'אקססוריז',
  jewelry: 'אקססוריז'
};

/**
 * זיהוי בגד מתמונה — נקודת כניסה ראשית
 * @param {string} imageDataUrl - תמונה כ-Data URL או URL
 * @returns {Promise<{name, color, category, season, event, confidence}>}
 */
/** עיבוד תמונה: חיתוך מרכזי + הכנה לזיהוי */
async function processUploadedImage(imageDataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const size = Math.min(img.width, img.height);
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;
      canvas.width = 400;
      canvas.height = 533;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#f7f4f2';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, sx, sy, size, size, 0, 0, canvas.width, canvas.height);
      resolve({
        dataUrl: canvas.toDataURL('image/jpeg', 0.88),
        bgRemoved: true,
        cropped: true
      });
    };
    img.onerror = () => resolve({ dataUrl: imageDataUrl, bgRemoved: false, cropped: false });
    img.src = imageDataUrl;
  });
}

async function analyzeClothingImage(imageDataUrl) {
  const processed = await processUploadedImage(imageDataUrl);
  const source = processed.dataUrl;
  let result;
  if (AI_CONFIG.useOpenAI && AI_CONFIG.apiKey) {
    result = await analyzeWithOpenAI(source);
  } else {
    result = await analyzeLocally(source);
  }
  return { ...result, processed };
}

async function analyzeClothingImageRaw(imageDataUrl) {
  if (AI_CONFIG.useOpenAI && AI_CONFIG.apiKey) {
    return analyzeWithOpenAI(imageDataUrl);
  }
  return analyzeLocally(imageDataUrl);
}

/**
 * זיהוי מקומי (דמו) — סימולציה עם עיכוב
 */
async function analyzeLocally(imageDataUrl) {
  await delay(1200 + Math.random() * 800);

  const dominant = await extractDominantColor(imageDataUrl);
  const mockResults = [
    { name: 'חולצה אלגנטית', category: 'חולצות', season: 'כל העונות', event: 'עבודה' },
    { name: 'שמלה קיצית', category: 'שמלות', season: 'קיץ', event: 'יומיומי' },
    { name: 'חצאית ג\'ינס', category: 'חצאיות', season: 'כל העונות', event: 'יומיומי' },
    { name: 'נעלי עקב', category: 'נעליים', season: 'כל העונות', event: 'ערב' },
    { name: 'תיק עור', category: 'תיקים', season: 'כל העונות', event: 'עבודה' }
  ];

  const pick = mockResults[Math.floor(Math.random() * mockResults.length)];

  return {
    name: pick.name,
    color: dominant.name,
    category: pick.category,
    season: pick.season,
    event: pick.event,
    confidence: 0.72 + Math.random() * 0.2,
    source: 'local'
  };
}

/**
 * זיהוי באמצעות OpenAI Vision API
 * @param {string} imageDataUrl
 */
async function analyzeWithOpenAI(imageDataUrl) {
  const prompt = `נתחי את תמונת הבגד. החזירי JSON בלבד בעברית עם השדות:
name (שם הבגד), color (צבע דומיננטי), category (אחת מ: חולצות, חצאיות, שמלות, נעליים, תיקים, אקססוריז),
season (אביב/קיץ/סתיו/חורף/כל העונות), event (יומיומי/עבודה/ערב/ספורט/אירוע), confidence (0-1)`;

  const body = {
    model: AI_CONFIG.model,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: imageDataUrl, detail: 'low' } }
        ]
      }
    ],
    max_tokens: 300,
    response_format: { type: 'json_object' }
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), AI_CONFIG.timeout);

  try {
    const res = await fetch(AI_CONFIG.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${AI_CONFIG.apiKey}`
      },
      body: JSON.stringify(body),
      signal: controller.signal
    });

    if (!res.ok) throw new Error('שגיאת שרת AI');

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    const parsed = JSON.parse(content);

    return {
      name: parsed.name || 'פריט ללא שם',
      color: parsed.color || 'לא ידוע',
      category: parsed.category || 'חולצות',
      season: parsed.season || 'כל העונות',
      event: parsed.event || 'יומיומי',
      confidence: parsed.confidence ?? 0.9,
      source: 'openai'
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * חילוץ צבע דומיננטי מהתמונה (Canvas)
 */
function extractDominantColor(imageDataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 32;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;

        let r = 0, g = 0, b = 0, count = 0;
        for (let i = 0; i < data.length; i += 16) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count++;
        }
        r = Math.round(r / count);
        g = Math.round(g / count);
        b = Math.round(b / count);

        resolve({ rgb: [r, g, b], name: rgbToHebrewColor(r, g, b) });
      } catch {
        resolve({ rgb: [139, 94, 131], name: 'סגול' });
      }
    };
    img.onerror = () => resolve({ rgb: [139, 94, 131], name: 'סגול' });
    img.src = imageDataUrl;
  });
}

/** המרת RGB לשם צבע בעברית */
function rgbToHebrewColor(r, g, b) {
  const colors = [
    { name: 'שחור', rgb: [30, 30, 30] },
    { name: 'לבן', rgb: [245, 245, 245] },
    { name: 'אפור', rgb: [128, 128, 128] },
    { name: 'בז\'', rgb: [210, 180, 140] },
    { name: 'חום', rgb: [139, 90, 43] },
    { name: 'אדום', rgb: [200, 50, 50] },
    { name: 'ורוד', rgb: [255, 150, 180] },
    { name: 'כתום', rgb: [255, 140, 0] },
    { name: 'צהוב', rgb: [255, 220, 50] },
    { name: 'ירוק', rgb: [50, 150, 80] },
    { name: 'כחול', rgb: [50, 100, 200] },
    { name: 'סגול', rgb: [130, 80, 140] },
    { name: 'נייבי', rgb: [0, 0, 128] }
  ];

  let minDist = Infinity;
  let closest = 'משולב';
  for (const c of colors) {
    const dist = Math.hypot(r - c.rgb[0], g - c.rgb[1], b - c.rgb[2]);
    if (dist < minDist) {
      minDist = dist;
      closest = c.name;
    }
  }
  return closest;
}

/**
 * המלצת לוק יומי (דמו / עתידי OpenAI)
 */
async function getDailyLookRecommendation(clothes, weather) {
  if (AI_CONFIG.useOpenAI && AI_CONFIG.apiKey) {
    return getLookRecommendationFromAI(clothes, weather);
  }

  await delay(400);

  const tops = clothes.filter(c => c.category === 'חולצות');
  const bottoms = clothes.filter(c => c.category === 'חצאיות' || c.category === 'שמלות');
  const shoes = clothes.filter(c => c.category === 'נעליים');

  const top = tops[0];
  const bottom = bottoms[0];
  const shoe = shoes[0];

  if (!top && !bottom) {
    return {
      title: 'הוסיפי בגדים לארון',
      description: 'כדי לקבל המלצות מותאמות, התחילי להעלות בגדים לארון שלך',
      items: []
    };
  }

  const parts = [top?.name, bottom?.name, shoe?.name].filter(Boolean);
  const isHot = weather?.temp >= 26;

  return {
    title: isHot ? 'לוק קיץ קליל' : 'לוק עסקי אלגנטי',
    description: parts.join(' + ') || 'שילוב מומלץ מהארון שלך',
    items: [top?.id, bottom?.id, shoe?.id].filter(Boolean)
  };
}

/** המלצת לוק מ-OpenAI — placeholder */
async function getLookRecommendationFromAI(clothes, weather) {
  /* חיבור עתידי */
  return getDailyLookRecommendation(clothes, weather);
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

window.AIService = {
  AI_CONFIG,
  analyzeClothingImage,
  analyzeClothingImageRaw,
  processUploadedImage,
  analyzeWithOpenAI,
  analyzeLocally,
  extractDominantColor,
  getDailyLookRecommendation,
  CATEGORY_MAP
};
