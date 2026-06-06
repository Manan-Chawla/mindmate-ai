/**
 * MindMate AI - Focus Pomodoro Timer Module
 */

let timerInterval = null;
let timerDuration = 25 * 60; // default 25m in seconds
let timeLeft = 25 * 60;
let isRunning = false;
let currentMode = 'study'; // 'study' or 'break'
let activeSessionDuration = 25; // in minutes

document.addEventListener('DOMContentLoaded', () => {
  const startBtn = document.getElementById('timerStartBtn');
  const pauseBtn = document.getElementById('timerPauseBtn');
  const resetBtn = document.getElementById('timerResetBtn');
  const minutesDisplay = document.getElementById('timerMinutes');
  const secondsDisplay = document.getElementById('timerSeconds');
  const progressCircle = document.querySelector('.progress-ring__circle');
  
  const modeBtns = document.querySelectorAll('.timer-mode-btn');

  // Initialize progress ring settings
  let circumference = 0;
  if (progressCircle) {
    const radius = progressCircle.r.baseVal.value;
    circumference = radius * 2 * Math.PI;
    progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    progressCircle.style.strokeDashoffset = circumference;
  }

  function setProgress(percent) {
    if (!progressCircle) return;
    const offset = circumference - (percent / 100 * circumference);
    progressCircle.style.strokeDashoffset = offset;
  }

  function updateDisplay() {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    
    if (minutesDisplay) minutesDisplay.innerText = String(mins).padStart(2, '0');
    if (secondsDisplay) secondsDisplay.innerText = String(secs).padStart(2, '0');
    
    const percent = (timeLeft / timerDuration) * 100;
    setProgress(percent);
  }

  function startTimer() {
    if (isRunning) return;
    isRunning = true;
    
    if (startBtn) startBtn.classList.add('d-none');
    if (pauseBtn) pauseBtn.classList.remove('d-none');
    
    timerInterval = setInterval(() => {
      timeLeft--;
      updateDisplay();
      
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        isRunning = false;
        playTimerSound();
        handleTimerCompletion();
      }
    }, 1000);
  }

  function pauseTimer() {
    if (!isRunning) return;
    isRunning = false;
    clearInterval(timerInterval);
    if (startBtn) startBtn.classList.remove('d-none');
    if (pauseBtn) pauseBtn.classList.add('d-none');
  }

  function resetTimer() {
    isRunning = false;
    clearInterval(timerInterval);
    timeLeft = timerDuration;
    updateDisplay();
    if (startBtn) startBtn.classList.remove('d-none');
    if (pauseBtn) pauseBtn.classList.add('d-none');
  }

  function setMode(studyMins, breakMins, activeBtn) {
    pauseTimer();
    
    modeBtns.forEach(btn => btn.classList.remove('active'));
    activeBtn.classList.add('active');
    
    // Toggle active session parameters
    currentMode = 'study';
    activeSessionDuration = studyMins;
    timerDuration = studyMins * 60;
    timeLeft = timerDuration;
    
    // Set text label
    const statusLabel = document.getElementById('timerStatusLabel');
    if (statusLabel) statusLabel.innerText = `Focus Session (${studyMins}m)`;
    
    updateDisplay();
  }

  function handleTimerCompletion() {
    if (currentMode === 'study') {
      // Log completed study session
      appState.focusSessions.push({
        timestamp: Date.now(),
        duration: activeSessionDuration,
        completed: true
      });
      
      checkTimerAchievements();
      saveState();
      
      // Notify user and switch to break
      alert(`🎉 Focus session completed! Time for a short break.`);
      
      // Auto transition to break mode
      currentMode = 'break';
      const activeBtn = document.querySelector('.timer-mode-btn.active');
      const breakMins = activeBtn ? parseInt(activeBtn.dataset.break) : 5;
      
      timerDuration = breakMins * 60;
      timeLeft = timerDuration;
      
      const statusLabel = document.getElementById('timerStatusLabel');
      if (statusLabel) statusLabel.innerText = `Relaxation Break (${breakMins}m)`;
      
      updateDisplay();
      startTimer(); // auto-start break
    } else {
      // Break over
      alert(`💪 Break over! Let's focus again.`);
      currentMode = 'study';
      timerDuration = activeSessionDuration * 60;
      timeLeft = timerDuration;
      
      const statusLabel = document.getElementById('timerStatusLabel');
      if (statusLabel) statusLabel.innerText = `Focus Session (${activeSessionDuration}m)`;
      
      updateDisplay();
      resetTimer();
    }
    
    // Update dashboard statistics
    updateDashboardTimerUI();
  }

  // Bind Buttons
  if (startBtn) startBtn.addEventListener('click', startTimer);
  if (pauseBtn) pauseBtn.addEventListener('click', pauseTimer);
  if (resetBtn) resetBtn.addEventListener('click', resetTimer);
  
  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const studyMins = parseInt(btn.dataset.study);
      const breakMins = parseInt(btn.dataset.break);
      setMode(studyMins, breakMins, btn);
    });
  });

  // Init display
  if (minutesDisplay) {
    updateDisplay();
  }
  
  updateDashboardTimerUI();
});

// Synthesize premium retro-futuristic chime using Web Audio API
function playTimerSound() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // First Chime note
    const osc1 = audioCtx.createOscillator();
    const gain1 = audioCtx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(660, audioCtx.currentTime); // E5
    osc1.frequency.setValueAtTime(880, audioCtx.currentTime + 0.12); // A5
    gain1.gain.setValueAtTime(0, audioCtx.currentTime);
    gain1.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.03);
    gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.45);
    
    osc1.connect(gain1);
    gain1.connect(audioCtx.destination);
    
    // Play notes
    osc1.start();
    osc1.stop(audioCtx.currentTime + 0.45);
    
    // Second harmony chime notes (150ms delay)
    setTimeout(() => {
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
      osc2.frequency.setValueAtTime(1174, audioCtx.currentTime + 0.12); // D6
      gain2.gain.setValueAtTime(0, audioCtx.currentTime);
      gain2.gain.linearRampToValueAtTime(0.35, audioCtx.currentTime + 0.03);
      gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.45);
      
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      osc2.start();
      osc2.stop(audioCtx.currentTime + 0.45);
    }, 150);

  } catch (err) {
    console.warn("Web Audio API not allowed or supported by browser.", err);
  }
}

function checkTimerAchievements() {
  const completedCount = appState.focusSessions.filter(s => s.completed).length;
  
  // 1 Completed Session
  if (completedCount >= 1 && !hasAchievement('focus-novice')) {
    unlockAchievement('focus-novice', "🏆 First focus interval complete! Focus Novice Badge unlocked!");
  }
  
  // 10 Completed Sessions
  if (completedCount >= 10 && !hasAchievement('focus-master')) {
    unlockAchievement('focus-master', "🏆 Focus Master Badge unlocked! (10+ Focus sessions)");
  }
}

function updateDashboardTimerUI() {
  const totalSessionsCountText = document.getElementById('dashboardFocusSessions');
  const totalHoursText = document.getElementById('dashboardStudyHours');
  
  const completedSessions = appState.focusSessions.filter(s => s.completed);
  
  if (totalSessionsCountText) {
    totalSessionsCountText.innerText = completedSessions.length;
  }
  
  if (totalHoursText) {
    const totalMinutes = completedSessions.reduce((acc, s) => acc + s.duration, 0);
    const hours = (totalMinutes / 60).toFixed(1);
    totalHoursText.innerText = `${hours} Hrs`;
  }
}
