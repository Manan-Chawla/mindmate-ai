/**
 * MindMate AI - Google Gemini API Connection Client
 */

// Helper: Call Gemini API 1.5 Flash
async function callGeminiAPI(prompt, systemInstruction = '', apiKey) {
  if (!apiKey) {
    throw new Error("Gemini API Key is missing. Enter it in Settings.");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  
  const payload = {
    contents: [
      {
        parts: [{ text: prompt }]
      }
    ]
  };

  if (systemInstruction) {
    payload.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to reach Gemini API.`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return text;
}

// Helper: Clean markdown wrap from JSON returns
function cleanJSONText(text) {
  let cleaned = text.trim();
  // Strip opening/closing code blocks
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3);
  }
  return cleaned.trim();
}

/**
 * Journal Analyzer System
 */
async function analyzeJournalEntry(entryText, apiKey) {
  // If no API key, execute mock fallback
  if (!apiKey) {
    return generateMockJournalAnalysis(entryText);
  }

  const systemInstruction = "You are a professional student wellness analyst. Your job is to analyze a student's journal entry and return JSON diagnostic values. Keep responses supportive, constructive, and actionable.";
  
  const prompt = `Analyze the student's journal entry below. 
Return ONLY a valid JSON object matching the template. Do NOT wrap inside codeblocks or output any extra words, just the JSON.

JSON Structure:
{
  "sentiment": "Detected emotional state (e.g. Hopeful, Anxious, Exhausted)",
  "stressLevel": "Calculated stress level formatted exactly like 'High (8/10)', 'Moderate (5/10)' or 'Low (2/10)'",
  "triggers": ["Specific trigger 1", "Specific trigger 2"],
  "strategies": ["Practical student coping tip 1", "Practical student coping tip 2"],
  "motivation": "Encouraging, personalized response addressing their specific exam pressure",
  "positiveAchievement": "Highlight a positive achievement or effort from their writing (if none is explicitly stated, encourage their persistence or the act of writing)."
}

Student Journal Entry:
"${entryText}"`;

  try {
    const responseText = await callGeminiAPI(prompt, systemInstruction, apiKey);
    const cleanedJson = cleanJSONText(responseText);
    return JSON.parse(cleanedJson);
  } catch (error) {
    console.error("Gemini Journal API failed, using fallback.", error);
    return generateMockJournalAnalysis(entryText);
  }
}

/**
 * AI Wellness Coach Multi-Turn Chat
 */
async function sendCoachMessage(chatHistory, newMessage, apiKey) {
  const systemInstruction = "You are MindMate AI, a supportive student wellness companion. Your role is to help students manage exam stress, anxiety, burnout, productivity challenges, and emotional struggles. You are not a therapist and should never diagnose medical conditions. Always provide supportive, practical, positive, and actionable guidance. Keep responses encouraging and student-friendly. Keep responses relatively concise (under 150 words).";

  if (!apiKey) {
    return generateMockCoachResponse(newMessage);
  }

  // Format history for Gemini API
  // Gemini expects: { role: 'user'|'model', parts: [{ text: '...' }] }
  const contents = chatHistory.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));
  
  // Add the new message
  contents.push({
    role: 'user',
    parts: [{ text: newMessage }]
  });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: contents,
        systemInstruction: {
          parts: [{ text: systemInstruction }]
        }
      })
    });

    if (!response.ok) throw new Error("Gemini API chat call failed.");
    const data = await response.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || "I'm listening, tell me more.";
  } catch (error) {
    console.error("Gemini Chat failed, using fallback.", error);
    return generateMockCoachResponse(newMessage);
  }
}

/**
 * Personalized Wellness Plan Generator
 */
async function generateWellnessPlanPlan(inputData, apiKey) {
  if (!apiKey) {
    return generateMockWellnessPlan(inputData);
  }

  const systemInstruction = "You are an expert student health and productivity consultant. You create balanced schedules that maximize focus while avoiding burnout. Return results ONLY in valid JSON matching the template.";

  const prompt = `Create a Daily Wellness Roadmap for a student preparing for the ${inputData.examType} exam.
Target Study Hours: ${inputData.studyHours} hours.
Target Sleep: ${inputData.sleepHours} hours.
Current Mood: ${inputData.mood}.
Current Stress Level: ${inputData.stress}/10.

Respond ONLY with a JSON object. Do NOT wrap inside codeblocks.

JSON Template:
{
  "morningRoutine": "A structured, calming 45-minute routine (e.g. light stretch, high-protein breakfast, no phone for 30m).",
  "studyPlan": "Suggested optimized block schedule (e.g. 50/10 Pomodoro blocks for difficult subjects first, keeping within their target of ${inputData.studyHours} study hours).",
  "breakSchedule": "Short and long recovery breaks recommendation, including refreshing activities.",
  "exerciseSuggestions": "A simple 15-30 minute active break (e.g., brisk walking, jogging, basic yoga).",
  "mindfulnessActivities": "A specific stress-relieving activity (e.g., box breathing, box visualization, sensory grounding).",
  "nightReflectionRoutine": "A wind-down routine for better sleep quality, aiming to hit their target of ${inputData.sleepHours} hours sleep."
}`;

  try {
    const responseText = await callGeminiAPI(prompt, systemInstruction, apiKey);
    const cleanedJson = cleanJSONText(responseText);
    return JSON.parse(cleanedJson);
  } catch (error) {
    console.error("Gemini Planner API failed, using fallback.", error);
    return generateMockWellnessPlan(inputData);
  }
}

/**
 * MOCK GENERATION FALLBACKS (To make the app run instantly out-of-the-box)
 */

function generateMockJournalAnalysis(text) {
  const rawText = text.toLowerCase();
  
  // Custom mock analytics based on key triggers
  let sentiment = "Reflective / Neutral";
  let stressLevel = "Moderate (5/10)";
  let triggers = ["Exam workload", "Focus blocks"];
  let strategies = [
    "Break study tasks into sub-tasks using checkboxes.",
    "Implement the 25-minute Pomodoro timer for tough topics."
  ];
  let motivation = "You are taking the time to express your feelings, which is a major step. Keep taking brief breaks and step forward day-by-day.";
  let positiveAchievement = "You completed your daily writing, showing true self-reflection.";

  if (rawText.includes("fail") || rawText.includes("mock") || rawText.includes("score")) {
    sentiment = "Anxious / Disappointed";
    stressLevel = "High (8/10)";
    triggers = ["Test results", "Performance expectations", "Fear of failure"];
    strategies = [
      "Review the errors without self-judgment; treat mock tests as learning diagnoses.",
      "Discuss your syllabus bottlenecks with a teacher or classmate.",
      "Take 10 minutes to practice box breathing before beginning a revision cycle."
    ];
    motivation = "A single exam score does not define your capabilities. High-pressure exams are test of endurance, and setbacks are natural stepping stones.";
    positiveAchievement = "Your willingness to analyze exam anxiety shows a high-growth mindset.";
  } else if (rawText.includes("sleep") || rawText.includes("tired") || rawText.includes("exhaust")) {
    sentiment = "Exhausted / Burned out";
    stressLevel = "Very High (9/10)";
    triggers = ["Sleep deprivation", "Continuous study cycles", "Physical fatigue"];
    strategies = [
      "Enforce an absolute screen shutdown 45 minutes before bedtime.",
      "Reduce study hours slightly tomorrow to allow 8 full hours of rest.",
      "Hydrate frequently and study near natural daylight."
    ];
    motivation = "Studying while sleep-deprived yields low memory retention. Sleep is not a reward for studying; it is a critical part of cognitive consolidation.";
    positiveAchievement = "Acknowledging physical exhaustion helps prevent long-term study burnout.";
  } else if (rawText.includes("good") || rawText.includes("happy") || rawText.includes("finish")) {
    sentiment = "Motivated / Productive";
    stressLevel = "Low (3/10)";
    triggers = ["Topic completion", "Stable momentum"];
    strategies = [
      "Record this productive state in your mind to recall during tougher days.",
      "Move to the next syllabus module while keeping short revision blocks."
    ];
    motivation = "Excellent momentum! Keep maintaining this balance of study and rest. You are building highly solid habits.";
    positiveAchievement = "Successfully completed your target tasks today.";
  }

  return { sentiment, stressLevel, triggers, strategies, motivation, positiveAchievement };
}

function generateMockCoachResponse(message) {
  const text = message.toLowerCase();
  
  if (text.includes("worried") || text.includes("anxious") || text.includes("fear")) {
    return "It's completely natural to feel anxious when preparing for a highly competitive exam like yours. Anxiety is just your mind highlighting something important to you. Let's tackle it by breaking things down. Focus strictly on what you can control *today*—perhaps a single study block or practice sheet. Try taking 5 deep breaths right now: inhale for 4 seconds, hold for 4, exhale for 4. What is one tiny task you can do in the next 15 minutes?";
  }
  
  if (text.includes("failed") || text.includes("mock") || text.includes("low score")) {
    return "I hear you, and failing or scoring low on a mock test hurts. But remember: mock tests are designed to find cracks in your preparation while there is still time to fix them. They are diagnostics, not final outcomes. Instead of focusing on the score, let's list 3 specific concepts that went wrong. Reviewing them tomorrow will prevent those errors on the actual exam day. You are building resilience. Keep going!";
  }
  
  if (text.includes("concentrate") || text.includes("focus") || text.includes("distract")) {
    return "Concentrating for hours is a skill that requires training. If you're struggling, stop trying to study for long stretches. Let's use the Pomodoro timer: study for just 25 minutes with your phone in another room, then take a 5-minute movement break. Also, clear your study table of everything except the subject you are currently reviewing. Shall we set a 25-minute timer now?";
  }
  
  if (text.includes("burnout") || text.includes("tired") || text.includes("give up")) {
    return "Please listen to your body. Feeling like giving up is a clear signal of fatigue, not lack of ability. Your brain is telling you it needs recovery. I recommend closing your books for the rest of today. Sleep early, go for a short walk outside without headphones, or talk to a friend about non-exam topics. Rest is productive. We can resume with a fresh mind tomorrow.";
  }

  return "I understand. Preparing for exams is an intense marathon, and it is completely normal to experience ups and downs. Tell me, how has your sleep and schedule been lately? Let's work together to make your study plan more manageable and less stressful.";
}

function generateMockWellnessPlan(input) {
  return {
    morningRoutine: "Start with a 10-minute stretching routine, followed by a high-protein breakfast. Avoid looking at mock tests or notifications for the first 30 minutes of the day to keep stress levels low.",
    studyPlan: `Since you want to study ${input.studyHours} hours, schedule 4 main blocks of 2 hours. Focus on the most challenging ${input.examType} topics in the morning when your cognitive stamina is highest. Keep a 50-minute study, 10-minute break rhythm.`,
    breakSchedule: "After the second study block, take a longer 45-minute lunch break. Step away from your desk completely. Listen to calming music or sit outside.",
    exerciseSuggestions: "In the late afternoon (around 5 PM), do a 20-minute active session. Go for a brisk walk, jog, or do light bodyweight exercises to release endorphins.",
    mindfulnessActivities: `Since your stress level is ${input.stress}/10, practice 4-7-8 breathing (inhale for 4s, hold for 7s, exhale for 8s) for 5 minutes before your evening study block to calm the nervous system.`,
    nightReflectionRoutine: `Write down 3 things you completed today to reinforce progress. Turn off all screens 45 minutes before sleep to ensure you achieve your target of ${input.sleepHours} hours of deep rest.`
  };
}
