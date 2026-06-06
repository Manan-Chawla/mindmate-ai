/**
 * MindMate AI - AI Reflection Journal Module
 */

document.addEventListener('DOMContentLoaded', () => {
  const journalInput = document.getElementById('journalInput');
  const analyzeBtn = document.getElementById('analyzeJournalBtn');
  const resultContainer = document.getElementById('journalResultContainer');
  
  if (analyzeBtn && journalInput) {
    analyzeBtn.addEventListener('click', async () => {
      const entryText = journalInput.value.trim();
      if (!entryText) {
        alert("Please write down some thoughts before analyzing.");
        return;
      }
      
      // Set loading state
      setJournalLoading(true);
      
      try {
        // Run AI Analysis using Gemini Client
        const analysis = await analyzeJournalEntry(entryText, appState.apiKey);
        
        // Save to LocalStorage Logs
        appState.journalLogs.push({
          timestamp: Date.now(),
          entry: entryText,
          analysis: analysis
        });
        
        // Check Achievement for Journaling
        checkJournalAchievements();
        
        saveState();
        
        // Render findings
        renderJournalAnalysis(analysis);
        
        // Clear input field on success
        journalInput.value = "";
        
      } catch (err) {
        console.error(err);
        alert("Unable to analyze journal at this moment. Please check your network connection or try again.");
      } finally {
        setJournalLoading(false);
      }
    });
  }
});

function setJournalLoading(isLoading) {
  const btn = document.getElementById('analyzeJournalBtn');
  const spinner = document.getElementById('journalSpinner');
  const btnText = document.getElementById('journalBtnText');
  
  if (isLoading) {
    btn.disabled = true;
    if (spinner) spinner.classList.remove('d-none');
    if (btnText) btnText.innerText = "Analyzing Thoughts...";
  } else {
    btn.disabled = false;
    if (spinner) spinner.classList.add('d-none');
    if (btnText) btnText.innerText = "Analyze Reflection";
  }
}

function renderJournalAnalysis(analysis) {
  const container = document.getElementById('journalResultContainer');
  if (!container) return;
  
  // Show section and scroll to it
  container.classList.remove('d-none');
  
  // Parse elements
  const sentimentEl = document.getElementById('journalSentiment');
  const stressEl = document.getElementById('journalStress');
  const triggersEl = document.getElementById('journalTriggers');
  const strategiesEl = document.getElementById('journalStrategies');
  const motivationEl = document.getElementById('journalMotivation');
  const achievementEl = document.getElementById('journalAchievement');
  
  if (sentimentEl) sentimentEl.innerText = analysis.sentiment || 'Reflective';
  if (stressEl) {
    stressEl.innerText = analysis.stressLevel || 'Moderate (5/10)';
    // Color code stress level
    stressEl.className = 'fw-bold';
    if (analysis.stressLevel.includes('High') || analysis.stressLevel.includes('9/') || analysis.stressLevel.includes('8/')) {
      stressEl.classList.add('text-danger');
    } else if (analysis.stressLevel.includes('Low') || analysis.stressLevel.includes('2/') || analysis.stressLevel.includes('3/')) {
      stressEl.classList.add('text-success');
    } else {
      stressEl.classList.add('text-warning');
    }
  }
  
  if (triggersEl) {
    triggersEl.innerHTML = "";
    if (analysis.triggers && analysis.triggers.length > 0) {
      analysis.triggers.forEach(trig => {
        const span = document.createElement('span');
        span.className = 'badge bg-secondary me-1 mb-1';
        span.innerText = trig;
        triggersEl.appendChild(span);
      });
    } else {
      triggersEl.innerHTML = `<span class="text-muted">No specific triggers detected.</span>`;
    }
  }
  
  if (strategiesEl) {
    strategiesEl.innerHTML = "";
    if (analysis.strategies && analysis.strategies.length > 0) {
      analysis.strategies.forEach(strat => {
        const li = document.createElement('li');
        li.className = 'mb-2 text-muted';
        li.innerHTML = `<i class="fas fa-check-circle text-success me-2"></i> ${strat}`;
        strategiesEl.appendChild(li);
      });
    } else {
      strategiesEl.innerHTML = `<li>No strategies recommended.</li>`;
    }
  }
  
  if (motivationEl) {
    motivationEl.innerText = analysis.motivation || 'Keep moving forward. You are doing well!';
  }
  
  if (achievementEl) {
    if (analysis.positiveAchievement) {
      document.getElementById('journalAchievementRow').classList.remove('d-none');
      achievementEl.innerText = analysis.positiveAchievement;
    } else {
      document.getElementById('journalAchievementRow').classList.add('d-none');
    }
  }
  
  // Re-calculate the wellness score as journal input alters the state
  if (window.updateWellnessScore) {
    window.updateWellnessScore();
  }
  
  // Scroll to results
  container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function checkJournalAchievements() {
  const count = appState.journalLogs.length;
  
  // 1 Journal Entry
  if (count >= 1 && !hasAchievement('journal-novice')) {
    unlockAchievement('journal-novice', "🏆 First Reflection logged! Journal Novice Badge unlocked!");
  }
  
  // 5 Journal Entries
  if (count >= 5 && !hasAchievement('journal-master')) {
    unlockAchievement('journal-master', "🏆 Journal Master Badge unlocked! (5+ Reflections)");
  }
}
