import { GoogleGenAI, Type } from "@google/genai";
import { FortuneResult, Strength, ElementType, Language } from "../types";

export const generateFortunes = async (
  date: Date, 
  language: Language,
  onProgress: (fortune: FortuneResult) => void
): Promise<{ dailyInfo: any }> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing in environment variables");
  }

  const ai = new GoogleGenAI({ apiKey });
  const dateString = date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // STEP 1: Get the Daily Pillars using Search (unchanged)
  const moodInstruction = language === 'zh' 
    ? "Provide the 'generalMood' in Simplified Chinese." 
    : "Provide the 'generalMood' in English.";

  const pillarPrompt = `
    Find the Chinese BaZi pillars (Year, Month, Day) for ${dateString}.
    Also provide a very brief "General Mood" of the day based on the elements.
    ${moodInstruction}
    
    Output strictly valid JSON only. Do not add markdown code blocks.
    Structure:
    {
       "yearPillar": "string (e.g. 甲辰)",
       "monthPillar": "string",
       "dayPillar": "string",
       "generalMood": "string"
    }
  `;

  let dailyInfo;
  
  try {
    const pillarResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash", 
      contents: pillarPrompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.1
      }
    });

    let pillarText = pillarResponse.text || "{}";
    pillarText = pillarText.trim().replace(/^```json/, "").replace(/^```/, "").replace(/```$/, "");
    dailyInfo = JSON.parse(pillarText);
    
    if (!dailyInfo.yearPillar || !dailyInfo.dayPillar) {
        throw new Error("Incomplete pillar data received");
    }
  } catch (error) {
    console.error("Step 1 (Pillars) failed:", error);
    throw new Error(language === 'zh' ? "获取日历数据失败，请重试。" : "Failed to retrieve astrological calendar data. Please try again.");
  }

  // STEP 2: Generate Fortunes one by one for maximum stability.

  const fetchSingleFortune = async (strengthType: 'STRONG' | 'WEAK', stemKey: string): Promise<FortuneResult> => {
    const langPrompt = language === 'zh' 
        ? "Language: Simplified Chinese. The 'prediction' MUST be in Chinese." 
        : "Language: English.";

    const prompt = `
      Date: ${dateString}
      Daily Pillars: Year ${dailyInfo.yearPillar}, Month ${dailyInfo.monthPillar}, Day ${dailyInfo.dayPillar}.
      
      Task: Generate a concise daily BaZi forecast (approx 40-50 words) specifically for a ${strengthType} ${stemKey} Day Master.
      ${langPrompt}
      
      Output strictly valid JSON with this structure:
      {
        "prediction": "string forecast"
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        // FIX: Add responseSchema for robust JSON output.
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            prediction: {
              type: Type.STRING,
              description: "A concise daily BaZi forecast (approx 40-50 words)."
            }
          },
          required: ["prediction"]
        },
        temperature: 0.3
      }
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);

    if (!data.prediction) {
      throw new Error(`Invalid data for ${strengthType} ${stemKey}`);
    }

    let chineseStem = "";
    let elementType = ElementType.WOOD;
    switch(stemKey) {
        case 'Jia': chineseStem = '甲木'; elementType = ElementType.WOOD; break;
        case 'Yi': chineseStem = '乙木'; elementType = ElementType.WOOD; break;
        case 'Bing': chineseStem = '丙火'; elementType = ElementType.FIRE; break;
        case 'Ding': chineseStem = '丁火'; elementType = ElementType.FIRE; break;
        case 'Wu': chineseStem = '戊土'; elementType = ElementType.EARTH; break;
        case 'Ji': chineseStem = '己土'; elementType = ElementType.EARTH; break;
        case 'Geng': chineseStem = '庚金'; elementType = ElementType.METAL; break;
        case 'Xin': chineseStem = '辛金'; elementType = ElementType.METAL; break;
        case 'Ren': chineseStem = '壬水'; elementType = ElementType.WATER; break;
        case 'Gui': chineseStem = '癸水'; elementType = ElementType.WATER; break;
        default: chineseStem = stemKey; elementType = ElementType.WOOD;
    }

    return {
        stem: stemKey,
        chineseStem: chineseStem,
        strength: strengthType === 'STRONG' ? Strength.STRONG : Strength.WEAK,
        content: data.prediction,
        elementType: elementType
    };
  };

  try {
    const stems = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'];
    const strengths: ('STRONG' | 'WEAK')[] = ['STRONG', 'WEAK'];
    const allTasks: {stem: string, strength: 'STRONG' | 'WEAK'}[] = [];
    
    for (const stem of stems) {
      for (const strength of strengths) {
        allTasks.push({ stem, strength });
      }
    }

    const concurrencyLimit = 5;
    for (let i = 0; i < allTasks.length; i += concurrencyLimit) {
        const chunk = allTasks.slice(i, i + concurrencyLimit);
        const promises = chunk.map(task => 
            fetchSingleFortune(task.strength, task.stem).then(fortune => {
                onProgress(fortune); // Stream result back to UI
                return fortune;
            })
        );
        await Promise.all(promises); // Wait for the current chunk to complete
    }

    return { dailyInfo };

  } catch (error) {
    console.error("Gemini API Error (Step 2 - Single Fortune Generation):", error);
    throw error;
  }
};
