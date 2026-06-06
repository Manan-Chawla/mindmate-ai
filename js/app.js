/**
 * MindMate AI - Core State Manager
 */

const STATE_KEY = 'MINDMATE_STATE';

// Initial/Default State Structure
const DEFAULT_STATE = {
  apiKey: '',
  userSettings: {
    examType: 'JEE',
    targetStudyHours: 8,
    targetSleepHours: 8,
  },
  moodLogs: [],
  focusSessions: [],
  journalLogs: [],
  achievements: []
};

// Global application state object
let appState = null;

// Initialize state
function initStore() {
  const stored = localStorage.getItem(STATE_KEY);
  if (stored) {
    try {
      appState = JSON.parse(stored);
      // Ensure all fields exist
      appState = { ...DEFAULT_STATE, ...appState };
    } catch (e) {
      console.error("Error parsing stored state, resetting.", e);
      appState = JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  } else {
    appState = JSON.parse(JSON.stringify(DEFAULT_STATE));
    seedDemoData();
  }
}

// Save state to local storage
function saveState() {
  localStorage.setItem(STATE_KEY, JSON.stringify(appState));
  // Dispatch custom event so other scripts can listen to state updates
  window.dispatchEvent(new Event('mindmate-state-updated'));
}

// Seed mock data for the last 7 days to make the app feel "alive" on first load
function seedDemoData() {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  
  // Seed Moods (last 7 days)
  const moodTemplates = [
    { score: 4, label: 'Happy', emoji: '😀' },      // Today
    { score: 2, label: 'Stressed', emoji: '😫' },   // Day -1
    { score: 3, label: 'Neutral', emoji: '😐' },    // Day -2
    { score: 5, label: 'Good', emoji: '🙂' },       // Day -3
    { score: 1, label: 'Anxious', emoji: '😰' },    // Day -4
    { score: 2, label: 'Stressed', emoji: '😫' },   // Day -5
    { score: 4, label: 'Happy', emoji: '😀' }       // Day -6
  ];
  
  appState.moodLogs = moodTemplates.map((mood, index) => ({
    timestamp: now - index * dayMs,
    score: mood.score,
    label: mood.label,
    emoji: mood.emoji
  })).reverse();

  // Seed Focus Sessions (2-3 sessions per day)
  for (let i = 0; i < 7; i++) {
    const dayTimestamp = now - i * dayMs;
    // Day 0: 3 sessions, Day 1: 1 session, Day 2: 4 sessions, etc.
    const sessionsToday = [3, 2, 4, 1, 2, 3, 2][i];
    const modes = [25, 50, 90];
    
    for (let s = 0; s < sessionsToday; s++) {
      const mode = modes[(i + s) % 3];
      appState.focusSessions.push({
        timestamp: dayTimestamp - (s * 3 * 60 * 60 * 1000), // separate sessions by 3 hrs
        duration: mode,
        completed: true
      });
    }
  }
  appState.focusSessions.reverse();

  // Seed Journal Logs (a few detailed journals)
  appState.journalLogs = [
    {
      timestamp: now - 3 * dayMs,
      entry: "I felt extremely overwhelmed today thinking about the JEE mock test coming up this weekend. The chemistry section is taking forever to finish and my confidence is dropping. I only slept 5 hours.",
      analysis: {
        sentiment: "Highly Anxious / Stressed",
        stressLevel: "High (8/10)",
        triggers: ["Chemistry syllabus", "Upcoming mock test", "Lack of sleep"],
        strategies: [
          "Break chemistry modules into smaller 20-minute chapters.",
          "Prioritize 7+ hours of sleep, as fatigue increases exam anxiety.",
          "Write down formula sheets for quick revision to build confidence."
        ],
        motivation: "You have already covered 70% of the syllabus. Remember, mock tests are diagnostics, not final grades. Keep taking consistent steps."
      }
    },
    {
      timestamp: now - 1 * dayMs,
      entry: "Had a great focus session today! Finished the integration chapter in math and did 20 practice questions. Feeling much better now.",
      analysis: {
        sentiment: "Determined / Good",
        stressLevel: "Low (3/10)",
        triggers: ["Math math integration completed"],
        strategies: [
          "Keep this momentum going by tackling the next chapter in physics tomorrow morning.",
          "Maintain the 50-minute study interval followed by 10-minute active breaks."
        ],
        motivation: "Seeing progress in math is fantastic! Celebrate these small victories; they aggregate into final success."
      }
    }
  ];

  // Seed Achievements
  appState.achievements = [
    { id: 'consistency-champion', unlockedAt: now - 2 * dayMs },
    { id: 'focus-novice', unlockedAt: now - 5 * dayMs }
  ];

  saveState();
  console.log("Demo data seeded successfully.");
}

// Calculate Current Mood Streak (consecutive days logged)
function getMoodStreak() {
  if (appState.moodLogs.length === 0) return 0;
  
  // Extract unique dates in YYYY-MM-DD
  const dates = appState.moodLogs.map(log => {
    const d = new Date(log.timestamp);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  
  const uniqueDates = [...new Set(dates)].sort();
  
  // Start from today or yesterday
  const todayStr = getLocalDateString(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);
  
  let currentStreak = 0;
  let searchDate = null;
  
  if (uniqueDates.includes(todayStr)) {
    searchDate = new Date();
  } else if (uniqueDates.includes(yesterdayStr)) {
    searchDate = yesterday;
  } else {
    return 0; // Streak is broken
  }
  
  while (true) {
    const searchStr = getLocalDateString(searchDate);
    if (uniqueDates.includes(searchStr)) {
      currentStreak++;
      searchDate.setDate(searchDate.getDate() - 1); // Move to previous day
    } else {
      break;
    }
  }
  
  return currentStreak;
}

function getLocalDateString(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// API Key management
function setApiKey(key) {
  appState.apiKey = key.trim();
  saveState();
}

function removeApiKey() {
  appState.apiKey = '';
  saveState();
}

// Canvas-based particles system (high performance fallback to particles.js)
function initCanvasParticles() {
  const canvas = document.createElement('canvas');
  canvas.id = 'particles-js';
  document.body.prepend(canvas);
  
  const ctx = canvas.getContext('2d');
  let particles = [];
  
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  
  window.addEventListener('resize', resize);
  resize();
  
  class Particle {
    constructor() {
      this.reset();
    }
    
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = Math.random() * 0.2 - 0.1;
      this.speedY = Math.random() * -0.2 - 0.03; // float slowly upwards
      this.alpha = Math.random() * 0.3 + 0.15; // subtle opacity
      
      const googleColors = [
        'rgba(66, 133, 244, ',   // Blue
        'rgba(234, 67, 53, ',    // Red
        'rgba(251, 188, 5, ',    // Yellow
        'rgba(52, 168, 83, '     // Green
      ];
      this.colorPrefix = googleColors[Math.floor(Math.random() * googleColors.length)];
    }
    
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      
      if (this.y < 0 || this.x < 0 || this.x > canvas.width) {
        this.reset();
        this.y = canvas.height;
      }
    }
    
    draw() {
      ctx.fillStyle = `${this.colorPrefix}${this.alpha})`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  const particleCount = Math.min(60, Math.floor((canvas.width * canvas.height) / 20000));
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }
  
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animate);
  }
  
  animate();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  initStore();
  initCanvasParticles();
  
  // Highlight active link in navigation
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-glass .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Setup Global Settings Modal Trigger if elements exist
  setupSettingsUI();
});

function setupSettingsUI() {
  const saveBtn = document.getElementById('saveSettingsBtn');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const apiKeyInput = document.getElementById('settingsApiKey');
      const examTypeSelect = document.getElementById('settingsExamType');
      const targetStudyInput = document.getElementById('settingsTargetStudy');
      const targetSleepInput = document.getElementById('settingsTargetSleep');
      
      if (apiKeyInput) setApiKey(apiKeyInput.value);
      
      if (examTypeSelect && targetStudyInput && targetSleepInput) {
        appState.userSettings.examType = examTypeSelect.value;
        appState.userSettings.targetStudyHours = parseFloat(targetStudyInput.value) || 8;
        appState.userSettings.targetSleepHours = parseFloat(targetSleepInput.value) || 8;
        saveState();
      }
      
      // Close bootstrap modal programmatically or via HTML attribute
      const modalElement = document.getElementById('settingsModal');
      if (modalElement) {
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) modal.hide();
      }
    });
  }
  
  // Pre-fill inputs when settings modal is opened
  const settingsModal = document.getElementById('settingsModal');
  if (settingsModal) {
    settingsModal.addEventListener('show.bs.modal', () => {
      const apiKeyInput = document.getElementById('settingsApiKey');
      const examTypeSelect = document.getElementById('settingsExamType');
      const targetStudyInput = document.getElementById('settingsTargetStudy');
      const targetSleepInput = document.getElementById('settingsTargetSleep');
      
      if (apiKeyInput) apiKeyInput.value = appState.apiKey || '';
      if (examTypeSelect) examTypeSelect.value = appState.userSettings.examType || 'JEE';
      if (targetStudyInput) targetStudyInput.value = appState.userSettings.targetStudyHours || 8;
      if (targetSleepInput) targetSleepInput.value = appState.userSettings.targetSleepHours || 8;
    });
  }
}
