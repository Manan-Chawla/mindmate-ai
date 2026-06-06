# MindMate AI 🧠

MindMate AI is a modern, production-ready, AI-powered static web application designed specifically for students preparing for high-pressure competitive examinations (such as JEE, NEET, UPSC, CAT, GATE, CUET, and Board Exams). 

The goal of the application is to help students monitor, understand, and improve their mental well-being during stressful academic periods through client-side AI insights, daily mood logs, structured reflection journals, Pomodoro focus management, and localized burnout prediction.

## 🚀 Key Features

- **Daily Mood Tracking System**: An interactive emoji logging panel that computes daily statistics and consecutive logging streaks.
- **AI Reflection Journal**: A mental logging suite. Gemini detects anxiety, gauges stress levels, captures specific triggers, highlights positive effort, and drafts coping advice.
- **AI Wellness Coach**: A ChatGPT-style chat helper with preset prompts, assisting students with mock test disappointment, focus bottlenecks, or fatigue.
- **Focus Timer**: A customizable Pomodoro study clock (25/5, 50/10, 90/20) with active SVG rings, logging completion times and playing customized chimes using the native browser Web Audio API.
- **Burnout Prediction Engine**: A multi-factor analysis script that checks recent moods, sleep hours, study target loads, and journal tension to flag High/Medium/Low burnout risk.
- **Wellness Score System**: A composite index (0-100) plotted via an animated counting gauge.
- **Personalized Wellness Plans**: Custom daily roadmap timetables (morning routine, study blocks, exercise, mindfulness slots) with an optimized printable format for PDF exports.
- **Progress Analytics**: Rich data visualizations using Chart.js, rendering weekly mood levels, stress/burnout trends, study durations, and wellness growth.
- **Gamification Closet**: Reward badges (e.g., *7-Day Streak*, *Consistency Champion*, *Journal Master*) which unlock on meeting criteria.

---

## 🛠️ Technology Stack

- **Frontend Core**: HTML5, CSS3, Vanilla ES6 JavaScript (No React, Angular, or Vue).
- **Styling UI**: Bootstrap 5 (dark mode configuration), Font Awesome 6 (vector glyphs), AOS (Animate on Scroll).
- **Charts Engine**: Chart.js.
- **AI Integration**: Google Gemini API via client-side fetch queries.
- **Storage**: Browser LocalStorage (No Firebase, MongoDB, or SQL databases).
- **Chimes & Notifications**: Native HTML5 Web Audio API synthesizer.
- **Particles**: Native HTML5 Canvas particle renderer.

---

## 📁 File Structure

```
mindmate-ai/
├── index.html          # Landing & Features Page
├── dashboard.html      # Student Cockpit (mood, timer, score, journals)
├── analytics.html      # Chart.js Visual Dashboard
├── coach.html          # Coach Chat & Timetable Roadmap generator
├── css/
│   └── style.css       # Layout styles & Glassmorphism definitions
├── js/
│   ├── app.js          # Unified LocalStorage State & settings
│   ├── gemini.js       # Gemini API client & Mock Presets fallback
│   ├── mood.js         # Mood log captures & streaks
│   ├── journal.js      # Journal analyzes & loading drawer
│   ├── timer.js        # Pomodoro & Web Audio chime
│   ├── burnout.js      # Burnout risk mathematics
│   ├── wellness.js     # Score calculation & roadmap printing
│   └── analytics.js    # Chart.js instances & date groupings
└── README.md           # Documentation
```

---

## 💾 LocalStorage Database Design

All persistent states are maintained inside a single JSON key `MINDMATE_STATE`:

```json
{
  "apiKey": "AIzaSy...",
  "userSettings": {
    "examType": "JEE",
    "targetStudyHours": 8,
    "targetSleepHours": 8
  },
  "moodLogs": [
    { "timestamp": 1717653600000, "score": 4, "label": "Good", "emoji": "🙂" }
  ],
  "focusSessions": [
    { "timestamp": 1717654200000, "duration": 25, "completed": true }
  ],
  "journalLogs": [
    {
      "timestamp": 1717655100000,
      "entry": "I am feeling overwhelmed with organic chemistry syllabus...",
      "analysis": {
        "sentiment": "Anxious",
        "stressLevel": "High (8/10)",
        "triggers": ["Organic Chemistry", "Syllabus backlog"],
        "strategies": ["Break chapters into 20m sections", "Review cheat sheets"],
        "motivation": "You have covered major parts. Setbacks are diagnostics.",
        "positiveAchievement": "Reflecting on bottlenecks shows growth mindset."
      }
    }
  ],
  "achievements": [
    { "id": "focus-novice", "unlockedAt": 1717654200000 }
  ]
}
```

---

## ⚙️ How to Run & Configure

1. **Clone/Download the files** to your local drive.
2. **Double-click `index.html`** or serve via local HTTP servers (e.g. `npx serve`, VS Code Live Server).
3. **Seeding Demo Data**: On first visit, the app automatically pre-populates 7 days of realistic study, mood, and sleep history so you can see graphs and metrics instantly.
4. **Enter Gemini API Key**:
   - Go to `dashboard.html`.
   - Click the **API Key & Settings** button in the top right.
   - Enter your key (`AIzaSy...`) obtained from [Google AI Studio](https://aistudio.google.com/).
   - Click **Save Changes**.
   - *Note: If no API key is specified, the application seamlessly runs on high-fidelity Smart Mock templates. This allows recruiters and reviewers to test all AI functions (chatting, plans, journal analyses) instantly without entering a key!*
