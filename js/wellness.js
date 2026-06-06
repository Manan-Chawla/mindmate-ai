/**
 * MindMate AI - Wellness Score & Personalized Wellness Plan Module
 */

// Calculate overall Wellness Score (0 - 100)
function calculateWellnessScore() {
  let score = 50; // starting base score
  
  // 1. Mood Component (Max +20 points)
  if (appState.moodLogs.length > 0) {
    const recentMoods = appState.moodLogs.slice(-5);
    const avgMood = recentMoods.reduce((sum, log) => sum + log.score, 0) / recentMoods.length;
    // scale 1-5 to 0-20
    score += (avgMood - 1) * 5; 
  } else {
    score += 10; // neutral weight
  }

  // 2. Sleep Component (Max +25 points)
  const targetSleep = appState.userSettings.targetSleepHours || 8;
  if (targetSleep >= 8) {
    score += 25;
  } else if (targetSleep >= 7) {
    score += 20;
  } else if (targetSleep >= 6) {
    score += 10;
  } else {
    score += 2;
  }

  // 3. Focus Sessions Completed today vs targets (Max +25 points)
  const todayStr = getLocalDateString(new Date());
  const todaySessions = appState.focusSessions.filter(s => {
    return getLocalDateString(new Date(s.timestamp)) === todayStr && s.completed;
  });
  
  if (todaySessions.length >= 3) {
    score += 25;
  } else if (todaySessions.length === 2) {
    score += 20;
  } else if (todaySessions.length === 1) {
    score += 12;
  } else {
    // Check if there are focus sessions from yesterday
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = getLocalDateString(yesterday);
    const yesterdaySessions = appState.focusSessions.filter(s => getLocalDateString(new Date(s.timestamp)) === yesterdayStr && s.completed);
    
    if (yesterdaySessions.length > 0) score += 5;
  }

  // 4. Journal/Stress Component (Max +30 points)
  if (appState.journalLogs.length > 0) {
    const lastJournal = appState.journalLogs[appState.journalLogs.length - 1];
    const stressStr = String(lastJournal.analysis?.stressLevel || '').toLowerCase();
    
    if (stressStr.includes('low') || stressStr.includes('1/') || stressStr.includes('2/') || stressStr.includes('3/')) {
      score += 30;
    } else if (stressStr.includes('moderate') || stressStr.includes('4/') || stressStr.includes('5/') || stressStr.includes('6/')) {
      score += 20;
    } else if (stressStr.includes('high') || stressStr.includes('7/') || stressStr.includes('8/') || stressStr.includes('9/')) {
      score += 5;
    } else {
      score += 15;
    }
  } else {
    score += 15;
  }

  // Deduct based on Burnout risk
  const risk = calculateBurnoutRisk();
  if (risk.score > 70) {
    score -= 15;
  } else if (risk.score > 40) {
    score -= 5;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

// Update Wellness circular UI dashboard indicator
function updateWellnessScoreUI() {
  const targetScore = calculateWellnessScore();
  
  const scoreText = document.getElementById('dashboardWellnessScore');
  const ringCircle = document.getElementById('dashboardWellnessRing');
  const labelText = document.getElementById('dashboardWellnessLabel');
  
  if (!scoreText) return; // not on dashboard page
  
  // Animate text counter
  let currentVal = 0;
  const interval = setInterval(() => {
    if (currentVal >= targetScore) {
      clearInterval(interval);
      scoreText.innerText = targetScore;
    } else {
      currentVal++;
      scoreText.innerText = currentVal;
    }
  }, 10);
  
  // Set ring offset
  if (ringCircle) {
    const radius = ringCircle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    ringCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    
    const offset = circumference - (targetScore / 100 * circumference);
    ringCircle.style.strokeDashoffset = offset;
    
    // Color code ring based on score
    if (targetScore >= 75) {
      ringCircle.style.stroke = '#34A853'; // Google Green (healthy)
      if (labelText) {
        labelText.innerText = "HEALTHY";
        labelText.className = "progress-ring-label text-success fw-bold";
      }
    } else if (targetScore >= 50) {
      ringCircle.style.stroke = '#FBBC05'; // Google Yellow (moderate)
      if (labelText) {
        labelText.innerText = "MODERATE";
        labelText.className = "progress-ring-label text-warning fw-bold";
      }
    } else {
      ringCircle.style.stroke = '#EA4335'; // Google Red (needs attention)
      if (labelText) {
        labelText.innerText = "ATTENTION";
        labelText.className = "progress-ring-label text-danger fw-bold";
      }
    }
  }
}

// Personalized Wellness Plan Form Handler
document.addEventListener('DOMContentLoaded', () => {
  // Init dashboard score
  updateWellnessScoreUI();
  
  // Setup plan generator form listener
  const generatePlanBtn = document.getElementById('generatePlanBtn');
  if (generatePlanBtn) {
    generatePlanBtn.addEventListener('click', async () => {
      const examType = document.getElementById('planExamType').value;
      const studyHours = parseFloat(document.getElementById('planStudyHours').value) || 8;
      const sleepHours = parseFloat(document.getElementById('planSleepHours').value) || 8;
      const mood = document.getElementById('planMood').value;
      const stress = parseInt(document.getElementById('planStress').value) || 5;
      
      setPlanLoading(true);
      
      const inputData = { examType, studyHours, sleepHours, mood, stress };
      
      try {
        const plan = await generateWellnessPlanPlan(inputData, appState.apiKey);
        renderWellnessPlan(plan);
      } catch (err) {
        console.error(err);
        alert("Failed to generate custom wellness roadmap. Please check settings or network.");
      } finally {
        setPlanLoading(false);
      }
    });
  }

  // Setup PDF Export Button
  const exportPdfBtn = document.getElementById('exportPlanPdfBtn');
  if (exportPdfBtn) {
    exportPdfBtn.addEventListener('click', () => {
      window.print();
    });
  }
});

function setPlanLoading(isLoading) {
  const btn = document.getElementById('generatePlanBtn');
  const spinner = document.getElementById('planSpinner');
  const text = document.getElementById('planBtnText');
  
  if (btn) {
    btn.disabled = isLoading;
    if (spinner) {
      if (isLoading) spinner.classList.remove('d-none');
      else spinner.classList.add('d-none');
    }
    if (text) {
      text.innerText = isLoading ? "Drafting Roadmap..." : "Generate Personalized Plan";
    }
  }
}

function renderWellnessPlan(plan) {
  const container = document.getElementById('planResultContainer');
  if (!container) return;
  
  container.classList.remove('d-none');
  
  // Fill cards
  document.getElementById('planMorning').innerText = plan.morningRoutine;
  document.getElementById('planStudy').innerText = plan.studyPlan;
  document.getElementById('planBreak').innerText = plan.breakSchedule;
  document.getElementById('planExercise').innerText = plan.exerciseSuggestions;
  document.getElementById('planMindfulness').innerText = plan.mindfulnessActivities;
  document.getElementById('planNight').innerText = plan.nightReflectionRoutine;
  
  // Scroll to results
  container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Global hook to recalculate score from other scripts
window.updateWellnessScore = updateWellnessScoreUI;
window.addEventListener('mindmate-state-updated', updateWellnessScoreUI);
