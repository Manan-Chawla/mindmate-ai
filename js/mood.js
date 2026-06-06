/**
 * MindMate AI - Mood Tracking Module
 */

function logMood(score, label, emoji) {
  const now = Date.now();
  const todayStr = getLocalDateString(new Date());
  
  // Check if we already logged a mood today
  const existingIndex = appState.moodLogs.findIndex(log => {
    const logDateStr = getLocalDateString(new Date(log.timestamp));
    return logDateStr === todayStr;
  });
  
  if (existingIndex !== -1) {
    // Update existing
    appState.moodLogs[existingIndex].score = score;
    appState.moodLogs[existingIndex].label = label;
    appState.moodLogs[existingIndex].emoji = emoji;
    appState.moodLogs[existingIndex].timestamp = now; // update time
  } else {
    // Add new
    appState.moodLogs.push({
      timestamp: now,
      score: score,
      label: label,
      emoji: emoji
    });
  }
  
  // Check streaks and achievements
  checkMoodAchievements();
  
  // Save changes
  saveState();
  
  // Update dashboard displays (if we are on the dashboard)
  updateDashboardMoodUI();
}

function checkMoodAchievements() {
  const streak = getMoodStreak();
  const now = Date.now();
  
  // 7-day Streak Achievement
  if (streak >= 7 && !hasAchievement('consistency-champion')) {
    unlockAchievement('consistency-champion', "🏆 7-Day Consistency Champion unlocked!");
  }
  
  // Stress Reducer Achievement (if logged low stress or good mood multiple times)
  const goodMoodCount = appState.moodLogs.filter(log => log.score >= 4).length;
  if (goodMoodCount >= 10 && !hasAchievement('stress-reducer')) {
    unlockAchievement('stress-reducer', "🏆 Stress Reducer Badge unlocked! (10+ Good Moods)");
  }
}

function hasAchievement(id) {
  return appState.achievements.some(a => a.id === id);
}

function unlockAchievement(id, notificationMsg) {
  appState.achievements.push({
    id: id,
    unlockedAt: Date.now()
  });
  
  // Show premium notification toast / alert
  showNotification(notificationMsg);
}

function showNotification(msg) {
  // Simple elegant toast injection
  const container = document.getElementById('toast-container') || createToastContainer();
  const toast = document.createElement('div');
  toast.className = 'glass-card border-success p-3 mb-2 text-dark';
  toast.style.boxShadow = '0 0 15px rgba(0, 230, 118, 0.4)';
  toast.style.animation = 'messageAppear 0.3s ease-out';
  toast.innerHTML = `<div class="d-flex align-items-center gap-2">
    <i class="fas fa-trophy text-warning"></i>
    <strong>${msg}</strong>
  </div>`;
  
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.5s';
    setTimeout(() => toast.remove(), 500);
  }, 4000);
}

function createToastContainer() {
  const container = document.createElement('div');
  container.id = 'toast-container';
  container.style.position = 'fixed';
  container.style.bottom = '20px';
  container.style.right = '20px';
  container.style.zIndex = '9999';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  document.body.appendChild(container);
  return container;
}

function updateDashboardMoodUI() {
  // Updates current mood status text on dashboard
  const moodStatusText = document.getElementById('dashboardCurrentMood');
  if (moodStatusText && appState.moodLogs.length > 0) {
    const lastMood = appState.moodLogs[appState.moodLogs.length - 1];
    moodStatusText.innerText = `${lastMood.emoji} ${lastMood.label}`;
  }
  
  // Updates streak counter
  const streakText = document.getElementById('dashboardStreak');
  if (streakText) {
    const streak = getMoodStreak();
    streakText.innerText = `${streak} Days`;
  }
}

// Initial binding
document.addEventListener('DOMContentLoaded', () => {
  const moodBtns = document.querySelectorAll('.mood-btn');
  if (moodBtns.length > 0) {
    // Pre-select today's mood if logged
    const todayStr = getLocalDateString(new Date());
    const todayMood = appState.moodLogs.find(log => getLocalDateString(new Date(log.timestamp)) === todayStr);
    
    if (todayMood) {
      const activeBtn = document.querySelector(`.mood-btn[data-mood="${todayMood.label}"]`);
      if (activeBtn) activeBtn.classList.add('active');
    }
    
    moodBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        moodBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const score = parseInt(btn.dataset.score);
        const label = btn.dataset.mood;
        const emoji = btn.querySelector('.emoji').innerText;
        
        logMood(score, label, emoji);
      });
    });
  }
  
  updateDashboardMoodUI();
});
