/**
 * MindMate AI - Burnout Detection Engine
 */

function calculateBurnoutRisk() {
  let riskScore = 30; // base risk
  
  // 1. Analyze Mood History (last 5 entries)
  if (appState.moodLogs.length > 0) {
    const recentMoods = appState.moodLogs.slice(-5);
    const avgMood = recentMoods.reduce((sum, log) => sum + log.score, 0) / recentMoods.length;
    
    if (avgMood < 2.0) {
      riskScore += 30; // Extreme low mood increases risk heavily
    } else if (avgMood < 3.0) {
      riskScore += 15; // Moderate low mood
    } else if (avgMood > 4.2) {
      riskScore -= 15; // Stable happy moods reduce risk
    }
  }

  // 2. Analyze Focus Sessions (excessive study vs lack of breaks)
  const recentSessions = appState.focusSessions.filter(s => {
    // filter last 3 days
    const threeDaysAgo = Date.now() - (3 * 24 * 60 * 60 * 1000);
    return s.timestamp >= threeDaysAgo && s.completed;
  });
  
  const totalStudyMinutes = recentSessions.reduce((sum, s) => sum + s.duration, 0);
  const avgDailyStudyHours = (totalStudyMinutes / 60) / 3;
  
  if (avgDailyStudyHours > 8) {
    riskScore += 20; // Excessive study volume
  } else if (avgDailyStudyHours > 5) {
    riskScore += 10;
  } else if (avgDailyStudyHours < 1.5) {
    // check if mood is also low (could indicate total avoidance / demotivation)
    riskScore += 5;
  }

  // 3. Analyze Sleep & Target Study Hours Settings
  const sleepTarget = appState.userSettings.targetSleepHours || 8;
  const studyTarget = appState.userSettings.targetStudyHours || 8;
  
  if (sleepTarget < 6) riskScore += 15; // Low sleep target directly drives burnout
  if (studyTarget > 10) riskScore += 10; // High study target adds constant pressure

  // 4. Analyze Journal sentiments
  if (appState.journalLogs.length > 0) {
    const recentJournals = appState.journalLogs.slice(-3);
    let highStressCounts = 0;
    let exhaustionKeywords = 0;
    
    recentJournals.forEach(j => {
      const stressStr = String(j.analysis?.stressLevel || '').toLowerCase();
      const sentimentStr = String(j.analysis?.sentiment || '').toLowerCase();
      const entryText = j.entry.toLowerCase();
      
      if (stressStr.includes('high') || stressStr.includes('8/') || stressStr.includes('9/')) {
        highStressCounts++;
      }
      
      if (sentimentStr.includes('exhaust') || sentimentStr.includes('tired') || sentimentStr.includes('give up') || sentimentStr.includes('overwhelmed')) {
        exhaustionKeywords++;
      } else if (entryText.includes('tired') || entryText.includes('exhausted') || entryText.includes('sleepy') || entryText.includes('give up')) {
        exhaustionKeywords++;
      }
    });
    
    if (highStressCounts >= 2) riskScore += 15;
    if (exhaustionKeywords >= 1) riskScore += 15;
  }

  // Clamp risk score between 0 and 100
  riskScore = Math.max(0, Math.min(100, riskScore));
  
  // Categorize Risk
  let category = 'Low Risk';
  let colorClass = 'text-success';
  
  if (riskScore >= 70) {
    category = 'High Risk';
    colorClass = 'text-danger';
  } else if (riskScore >= 40) {
    category = 'Medium Risk';
    colorClass = 'text-warning';
  }
  
  return {
    score: riskScore,
    category: category,
    colorClass: colorClass
  };
}

function getBurnoutAlertsAndRecommendations(riskObj) {
  const score = riskObj.score;
  let recommendations = [];
  let title = "";
  let description = "";
  
  if (score >= 70) {
    title = "⚠️ High Burnout Risk Detected";
    description = "Your recent study patterns and wellness logs show significant pressure and physical fatigue. Immediate recovery is strongly recommended.";
    recommendations = [
      "Take an absolute study holiday tomorrow. Stepping away is productive.",
      "Get a solid 8+ hours of sleep tonight. No late-night screens.",
      "Discuss your workload bottlenecks with a teacher, mentor, or parent.",
      "Engage in active mindfulness: sit quietly or practice box breathing for 10 minutes."
    ];
  } else if (score >= 40) {
    title = "⚠️ Moderate Burnout Risk detected";
    description = "You're holding up well, but fatigue is beginning to accumulate. Let's adjust your pacing.";
    recommendations = [
      "Ensure you take a 10-minute active break for every 50 minutes of study.",
      "Try to keep study sessions restricted to your planned target hours.",
      "Go outdoors for a 15-minute walk today to refresh your workspace perspective.",
      "Hydrate well and make sure to have at least one meal completely away from your desk."
    ];
  } else {
    title = "✅ Low Burnout Risk";
    description = "Excellent! You are maintaining a healthy balance between your study targets and rest intervals. Keep this pace.";
    recommendations = [
      "Maintain your regular sleeping schedule.",
      "Continue logging your moods to build your consistency streak.",
      "Try increasing your study target slightly if needed, but watch your wellness index closely."
    ];
  }
  
  return {
    title,
    description,
    recommendations
  };
}

function updateDashboardBurnoutUI() {
  const burnoutValueText = document.getElementById('dashboardBurnoutScore');
  const burnoutCategoryText = document.getElementById('dashboardBurnoutCategory');
  const alertContainer = document.getElementById('dashboardBurnoutAlertCard');
  
  const risk = calculateBurnoutRisk();
  
  if (burnoutValueText) {
    burnoutValueText.innerText = `${risk.score}%`;
    burnoutValueText.className = `dashboard-stat-value ${risk.colorClass}`;
  }
  
  if (burnoutCategoryText) {
    burnoutCategoryText.innerText = risk.category;
    burnoutCategoryText.className = `small fw-bold ${risk.colorClass}`;
  }
  
  // Render dashboard alert block if it exists
  if (alertContainer) {
    const details = getBurnoutAlertsAndRecommendations(risk);
    
    // Only show prominent alert card if risk is Medium or High
    if (risk.score >= 40) {
      alertContainer.classList.remove('d-none');
      
      const titleEl = document.getElementById('burnoutAlertTitle');
      const descEl = document.getElementById('burnoutAlertDescription');
      const recsEl = document.getElementById('burnoutAlertRecommendations');
      
      if (titleEl) titleEl.innerText = details.title;
      if (descEl) descEl.innerText = details.description;
      
      if (recsEl) {
        recsEl.innerHTML = "";
        details.recommendations.forEach(rec => {
          const li = document.createElement('li');
          li.className = 'small mb-1 text-muted';
          li.innerHTML = `<i class="fas fa-exclamation-circle me-2 ${risk.colorClass}"></i>${rec}`;
          recsEl.appendChild(li);
        });
      }
    } else {
      alertContainer.classList.add('d-none');
    }
  }
}

// Update burnout displays on page load
document.addEventListener('DOMContentLoaded', () => {
  updateDashboardBurnoutUI();
});
window.addEventListener('mindmate-state-updated', updateDashboardBurnoutUI);
