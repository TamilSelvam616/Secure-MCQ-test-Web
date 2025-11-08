// Enhanced security measures
document.addEventListener('contextmenu', (e) => {
  if (quizContainer.classList.contains('hidden') === false) {
    e.preventDefault();
    showToast('Right-click is disabled during the assessment.', 'warning');
  }
});

document.addEventListener('keydown', (e) => {
  if (quizContainer.classList.contains('hidden') === false) {
    if (
      e.key === 'F12' ||
      (e.ctrlKey && e.shiftKey && e.key === 'I') ||
      (e.ctrlKey && e.shiftKey && e.key === 'C') ||
      (e.ctrlKey && e.key === 'u') ||
      (e.key === 'Tab' && e.altKey)
    ) {
      e.preventDefault();
      showToast('This action is not allowed during the assessment.', 'warning');
      handleTabSwitch();
    }
  }
});

// Tab switching and fullscreen detection
let tabSwitchCount = 0;
let maxTabSwitches = 1;
const tabWarningEl = document.getElementById('tab-warning');
const tabCountEl = document.getElementById('tab-count');
const fullscreenWarning = document.getElementById('fullscreen-warning');
const continueFullscreenBtn = document.getElementById('continue-fullscreen');
const refreshWarning = document.getElementById('refresh-warning');
const continueTestBtn = document.getElementById('continue-test');

function enterFullscreen() {
  const elem = document.documentElement;
  if (elem.requestFullscreen) {
    elem.requestFullscreen().catch(err => console.error('Error enabling fullscreen:', err));
  } else if (elem.webkitRequestFullscreen) {
    elem.webkitRequestFullscreen();
  } else if (elem.msRequestFullscreen) {
    elem.msRequestFullscreen();
  }
}

function exitFullscreen() {
  if (document.exitFullscreen) {
    document.exitFullscreen();
  } else if (document.webkitExitFullscreen) {
    document.webkitExitFullscreen();
  } else if (document.msExitFullscreen) {
    document.msExitFullscreen();
  }
}

function isFullscreen() {
  return document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement;
}

document.addEventListener('fullscreenchange', handleFullscreenChange);
document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
document.addEventListener('msfullscreenchange', handleFullscreenChange);

function handleFullscreenChange() {
  if (!isFullscreen() && quizContainer.classList.contains('hidden') === false) {
    fullscreenWarning.classList.remove('hidden');
    handleTabSwitch();
  } else {
    fullscreenWarning.classList.add('hidden');
  }
}

function handleBeforeUnload(e) {
  if (isQuizInProgress && isFullscreen()) {
    e.preventDefault();
    e.returnValue = 'Refreshing or closing the page will submit your test. Are you sure you want to leave?';
    return e.returnValue;
  }
}

function handleUnload() {
  if (isQuizInProgress && isFullscreen()) {
    showResult();
  }
}

function showRefreshWarning() {
  if (isQuizInProgress && isFullscreen() && !refreshAttempted) {
    refreshAttempted = true;
    refreshWarning.classList.remove('hidden');
    clearInterval(timer);
  }
}

let refreshAttempted = false;
continueTestBtn.addEventListener('click', () => {
  refreshWarning.classList.add('hidden');
  refreshAttempted = false;
  startTimer();
});

window.addEventListener('beforeunload', handleBeforeUnload);
window.addEventListener('unload', handleUnload);

document.addEventListener('keydown', (e) => {
  if (isQuizInProgress && isFullscreen()) {
    if (e.key === 'F5' || (e.ctrlKey && e.key === 'r') || (e.ctrlKey && e.shiftKey && e.key === 'R')) {
      e.preventDefault();
      showRefreshWarning();
    }
  }
});

function handleTabSwitch() {
  tabSwitchCount++;
  saveState();

  if (maxTabSwitches === 0) {
    showToast('Assessment auto-submitted due to leaving fullscreen mode.', 'error');
    showResult();
    return;
  }

  if (tabSwitchCount > maxTabSwitches) {
    showToast('Assessment auto-submitted due to leaving fullscreen mode.', 'error');
    showResult();
    return;
  }

  tabWarningEl.classList.remove('hidden');
  tabCountEl.textContent = tabSwitchCount;
  document.body.classList.add('blink-warning');
  setTimeout(() => document.body.classList.remove('blink-warning'), 3000);

  if (maxTabSwitches === 1) {
    showToast(`Warning! This is your only attempt. Next violation will submit your test.`, 'warning');
  } else {
    const remaining = maxTabSwitches - tabSwitchCount;
    showToast(`Warning! ${remaining} attempt(s) remaining.`, 'warning');
  }
}

continueFullscreenBtn.addEventListener('click', () => {
  enterFullscreen();
  fullscreenWarning.classList.add('hidden');
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && quizContainer.classList.contains('hidden') === false) {
    handleTabSwitch();
  }
});

window.addEventListener('blur', () => {
  if (quizContainer.classList.contains('hidden') === false) {
    handleTabSwitch();
  }
});

function showToast(message, type = 'info') {
  const existingToast = document.getElementById('custom-toast');
  if (existingToast) existingToast.remove();

  const toast = document.createElement('div');
  toast.id = 'custom-toast';
  toast.className = `show ${type === 'error' ? 'bg-red-500' : type === 'warning' ? 'bg-yellow-500' : type === 'success' ? 'bg-green-500' : 'bg-blue-500'}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.parentNode?.removeChild(toast), 300);
  }, 3000);
}

// Questions and state
let questions = [];
let currentQuestion = 0;
let score = 0;
let answers = [];
let testDuration = 5; // minutes
let timeLeft = testDuration * 60; // seconds
let userName = '';
let userEmail = '';
let timer;
let startTime = null;
let isQuizInProgress = false;

// DOM Elements
const modeSelection = document.getElementById('mode-selection');
const teacherLogin = document.getElementById('teacher-login');
const formContainer = document.getElementById('form-container');
const quizContainer = document.getElementById('quiz-container');
const resultContainer = document.getElementById('result-container');
const teacherDashboard = document.getElementById('teacher-dashboard');
const studentModeBtn = document.getElementById('student-mode-btn');
const teacherModeBtn = document.getElementById('teacher-mode-btn');
const startBtn = document.getElementById('start-btn');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const nameError = document.getElementById('name-error');
const emailError = document.getElementById('email-error');
const emailExistsError = document.getElementById('email-exists-error');
const questionEl = document.getElementById('question');
const optionsEl = document.getElementById('options');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const submitBtn = document.getElementById('submit-btn');
const resultEl = document.getElementById('result');
const timerEl = document.getElementById('timer');
const progressBar = document.getElementById('progress-bar');
const currentQEl = document.getElementById('current-q');
const totalQsEl = document.getElementById('total-qs');
const exportResultsBtn = document.getElementById('export-results');
const clearResultsBtn = document.getElementById('clear-results');
const resultsTableBody = document.getElementById('results-table-body');
const totalStudentsEl = document.getElementById('total-students');
const avgScoreEl = document.getElementById('avg-score');
const minScoreEl = document.getElementById('min-score');
const maxScoreEl = document.getElementById('max-score');
const backToModeFromStudent = document.getElementById('back-to-mode-from-student');
const backToModeFromResult = document.getElementById('back-to-mode-from-result');
const backToModeFromTeacher = document.getElementById('back-to-mode-from-teacher');
const backToModeFromLogin = document.getElementById('back-to-mode-from-login');
const questionFile = document.getElementById('question-file');
const fileName = document.getElementById('file-name');
const uploadQuestionsBtn = document.getElementById('upload-questions');
const uploadStatus = document.getElementById('upload-status');
const manualQuestions = document.getElementById('manual-questions');
const addQuestionBtn = document.getElementById('add-question');
const saveQuestionsBtn = document.getElementById('save-questions');
const testDurationInput = document.getElementById('test-duration');
const allowedTabSwitchesInput = document.getElementById('allowed-tab-switches');
const saveSettingsBtn = document.getElementById('save-settings');
const testTimeMinutesEl = document.getElementById('test-time-minutes');
const teacherEmailInput = document.getElementById('teacher-email');
const teacherPasswordInput = document.getElementById('teacher-password');
const teacherLoginBtn = document.getElementById('teacher-login-btn');
const teacherLoginError = document.getElementById('teacher-login-error');
const teacherEmailDisplay = document.getElementById('teacher-email-display');

// Initialize UI with saved settings from backend
async function initializeSettings() {
  try {
    const response = await fetch('http://localhost:3000/api/settings');
    const settings = await response.json();
    
    testDuration = settings.testDuration || 5;
    maxTabSwitches = settings.maxTabSwitches || 2;
    
    testDurationInput.value = testDuration;
    testTimeMinutesEl.textContent = testDuration;
    allowedTabSwitchesInput.value = maxTabSwitches;
  } catch (error) {
    console.error('Error loading settings:', error);
    // Use defaults if API fails
    testDurationInput.value = testDuration;
    testTimeMinutesEl.textContent = testDuration;
    allowedTabSwitchesInput.value = maxTabSwitches;
  }
}

// Clear teacher login state on page reload
if (performance.navigation.type === 1) {
  localStorage.removeItem('teacherLoggedIn');
  localStorage.removeItem('teacherEmail');
}

// Back navigation handlers
backToModeFromStudent.addEventListener('click', () => {
  formContainer.classList.add('hidden');
  modeSelection.classList.remove('hidden');
  exitFullscreen();
  isQuizInProgress = false;
});

backToModeFromResult.addEventListener('click', () => {
  resultContainer.classList.add('hidden');
  modeSelection.classList.remove('hidden');
  exitFullscreen();
  isQuizInProgress = false;
});

backToModeFromTeacher.addEventListener('click', () => {
  teacherDashboard.classList.add('hidden');
  modeSelection.classList.remove('hidden');
  localStorage.removeItem('teacherLoggedIn');
  localStorage.removeItem('teacherEmail');
  isQuizInProgress = false;
});

backToModeFromLogin.addEventListener('click', () => {
  teacherLogin.classList.add('hidden');
  modeSelection.classList.remove('hidden');
  isQuizInProgress = false;
});

// Mode selection handlers
async function loadQuestions() {
  try {
    const response = await fetch('http://localhost:3000/api/questions');
    const data = await response.json();
    questions = data;
    updateQuestionCount();
  } catch (error) {
    showToast('Error loading questions. Please try again.', 'error');
  }
}

studentModeBtn.addEventListener('click', async () => {
  await loadQuestions();
  if (questions.length === 0) {
    showToast('No questions available. Please add questions in Teacher Mode first.', 'error');
    return;
  }
  modeSelection.classList.add('hidden');
  formContainer.classList.remove('hidden');
  isQuizInProgress = false;
});

teacherModeBtn.addEventListener('click', () => {
  modeSelection.classList.add('hidden');
  teacherLogin.classList.remove('hidden');
  isQuizInProgress = false;
});

// Teacher login handler
teacherLoginBtn.addEventListener('click', async () => {
  const email = teacherEmailInput.value.trim();
  const password = teacherPasswordInput.value;

  try {
    const response = await fetch('http://localhost:3000/api/teacher/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();

    if (data.success) {
      teacherLogin.classList.add('hidden');
      teacherDashboard.classList.remove('hidden');
      teacherEmailDisplay.textContent = email;
      localStorage.setItem('teacherLoggedIn', 'true');
      localStorage.setItem('teacherEmail', email);
      loadResults();
    } else {
      teacherLoginError.classList.remove('hidden');
      showToast(data.error, 'error');
    }
  } catch (error) {
    showToast('Error during login. Please try again.', 'error');
  }
});

// Save settings
saveSettingsBtn.addEventListener('click', async () => {
  testDuration = parseInt(testDurationInput.value) || 5;
  maxTabSwitches = parseInt(allowedTabSwitchesInput.value) || 2;

  try {
    const response = await fetch('http://localhost:3000/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        testDuration,
        maxTabSwitches,
        teacherEmail: localStorage.getItem('teacherEmail')
      })
    });
    const data = await response.json();

    if (data.success) {
      testTimeMinutesEl.textContent = testDuration;
      showToast('Settings saved successfully!', 'success');
    } else {
      showToast('Error saving settings.', 'error');
    }
  } catch (error) {
    showToast('Error saving settings. Please try again.', 'error');
  }
});

// Update question count display
function updateQuestionCount() {
  totalQsEl.textContent = questions.length;
}

// Save state to localStorage (for quiz progress)
function saveState() {
  const state = {
    userName,
    userEmail,
    currentQuestion,
    answers,
    tabSwitchCount,
    timeLeft,
    quizStarted: formContainer.classList.contains('hidden'),
    startTime
  };
  localStorage.setItem('quizState', JSON.stringify(state));
}

// Check if email has already taken the test
async function hasEmailTakenTest(email) {
  try {
    const response = await fetch(`http://localhost:3000/api/results/check?email=${encodeURIComponent(email)}`);
    const data = await response.json();
    return data.exists;
  } catch (error) {
    showToast('Error checking email status.', 'error');
    return false;
  }
}

// Save results to backend
async function saveResults() {
  const timeSpent = startTime ? Math.floor((new Date() - startTime) / 1000) : 0;
  const minutes = Math.floor(timeSpent / 60);
  const seconds = Math.floor(timeSpent % 60);
  const timeSpentFormatted = `${minutes}m ${seconds}s`;

  const studentAnswers = answers.map((answer, index) => ({
    question: questions[index].question,
    selectedOption: answer !== null ? questions[index].options[answer] : 'Not answered',
    correctOption: questions[index].options[questions[index].correct],
    isCorrect: answer === questions[index].correct
  }));

  const result = {
    name: userName,
    email: userEmail,
    score: score,
    total: questions.length,
    percentage: Math.round((score / questions.length) * 100),
    timeSpent: timeSpentFormatted,
    tabSwitches: tabSwitchCount,
    completedAt: new Date().toLocaleString(),
    answers: studentAnswers
  };

  try {
    const response = await fetch('http://localhost:3000/api/results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result)
    });
    const data = await response.json();
    if (data.success) {
      showToast('Results saved successfully!', 'success');
    } else {
      showToast('Error saving results.', 'error');
    }
  } catch (error) {
    showToast('Error saving results. Please try again.', 'error');
  }
}

// Load results for teacher dashboard
async function loadResults() {
  try {
    const response = await fetch('http://localhost:3000/api/results');
    const results = await response.json();

    totalStudentsEl.textContent = results.length;
    if (results.length > 0) {
      const percentages = results.map(r => r.percentage);
      const avg = Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length);
      const min = Math.min(...percentages);
      const max = Math.max(...percentages);

      avgScoreEl.textContent = `${avg}%`;
      minScoreEl.textContent = `${min}%`;
      maxScoreEl.textContent = `${max}%`;
    } else {
      avgScoreEl.textContent = '0%';
      minScoreEl.textContent = '0%';
      maxScoreEl.textContent = '0%';
    }

    resultsTableBody.innerHTML = results.length === 0
      ? `<tr><td colspan="8" class="text-center py-4 text-gray-500">No results available yet.</td></tr>`
      : results.map((result, index) => `
          <tr class="border-b hover:bg-gray-50">
            <td class="py-2 px-3">${result.name}</td>
            <td class="py-2 px-3">${result.email}</td>
            <td class="text-center py-2 px-3">${result.score}/${result.total}</td>
            <td class="text-center py-2 px-3 font-medium ${result.percentage >= 70 ? 'text-green-600' : result.percentage >= 50 ? 'text-yellow-600' : 'text-red-600'}">${result.percentage}%</td>
            <td class="text-center py-2 px-3">${result.timeSpent}</td>
            <td class="text-center py-2 px-3">${result.tabSwitches}</td>
            <td class="text-center py-2 px-3">${result.completedAt}</td>
            <td class="text-center py-2 px-3">
              <button class="text-blue-600 hover:text-blue-800 view-answers" data-index="${index}">View Answers</button>
            </td>
          </tr>
        `).join('');

    document.querySelectorAll('.view-answers').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = e.target.getAttribute('data-index');
        viewStudentAnswers(index);
      });
    });
  } catch (error) {
    showToast('Error loading results.', 'error');
  }
}

// View student answers
async function viewStudentAnswers(index) {
  try {
    const response = await fetch('http://localhost:3000/api/results');
    const results = await response.json();
    const result = results[index];

    if (!result) return;

    let answersHTML = `
      <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white p-6 rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-lg font-semibold">Answers for ${result.name}</h3>
            <button class="text-gray-500 hover:text-gray-700 close-answers">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div class="space-y-4">
    `;

    result.answers.forEach((answer, i) => {
      answersHTML += `
        <div class="border rounded p-3 ${answer.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}">
          <div class="font-medium mb-2">Q${i + 1}: ${answer.question}</div>
          <div class="text-sm ${answer.isCorrect ? 'text-green-700' : 'text-red-700'} mb-1">
            Student's answer: ${answer.selectedOption} ${answer.isCorrect ? ' ✓' : ' ✗'}
          </div>
          ${!answer.isCorrect ? `<div class="text-sm text-green-700">Correct answer: ${answer.correctOption}</div>` : ''}
        </div>
      `;
    });

    answersHTML += `</div></div></div>`;
    document.body.insertAdjacentHTML('beforeend', answersHTML);
    document.querySelector('.close-answers').addEventListener('click', () => {
      document.querySelector('.fixed.inset-0').remove();
    });
  } catch (error) {
    showToast('Error loading answers.', 'error');
  }
}

// Export results as CSV
exportResultsBtn.addEventListener('click', async () => {
  try {
    const response = await fetch('http://localhost:3000/api/results');
    const results = await response.json();

    if (results.length === 0) {
      showToast('No results to export.', 'warning');
      return;
    }

    let csvContent = 'Name,Email,Score,Percentage,Time Spent,Tab Switches,Completed At\n';
    results.forEach(result => {
      csvContent += `"${result.name.replace(/"/g, '""')}","${result.email}",${result.score}/${result.total},${result.percentage}%,${result.timeSpent},${result.tabSwitches},${result.completedAt}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'quiz_results.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Results exported successfully.', 'success');
  } catch (error) {
    showToast('Error exporting results.', 'error');
  }
});

// Clear all results
clearResultsBtn.addEventListener('click', async () => {
  if (confirm('Are you sure you want to clear all results? This action cannot be undone.')) {
    try {
      const response = await fetch('http://localhost:3000/api/results/clear', { method: 'DELETE' });
      const data = await response.json();
      if (data.success) {
        loadResults();
        showToast('All results have been cleared.', 'success');
      } else {
        showToast('Error clearing results.', 'error');
      }
    } catch (error) {
      showToast('Error clearing results. Please try again.', 'error');
    }
  }
});

// Load state from localStorage
async function loadState() {
  await initializeSettings(); // Load settings from backend
  
  const state = JSON.parse(localStorage.getItem('quizState'));
  if (state && state.quizStarted) {
    userName = state.userName || '';
    userEmail = state.userEmail || '';
    currentQuestion = state.currentQuestion || 0;
    answers = state.answers || new Array(questions.length).fill(null);
    tabSwitchCount = state.tabSwitchCount || 0;
    timeLeft = state.timeLeft || testDuration * 60;
    startTime = state.startTime || new Date();

    tabCountEl.textContent = tabSwitchCount;
    if (tabSwitchCount > 0) tabWarningEl.classList.remove('hidden');

    modeSelection.classList.add('hidden');
    formContainer.classList.add('hidden');
    quizContainer.classList.remove('hidden');

    nameInput.value = userName;
    emailInput.value = userEmail;

    isQuizInProgress = true;
    startTimer();
    loadQuestion();
  }

  const teacherLoggedIn = localStorage.getItem('teacherLoggedIn');
  const teacherEmail = localStorage.getItem('teacherEmail');
  if (teacherLoggedIn === 'true' && teacherEmail) {
    modeSelection.classList.add('hidden');
    teacherDashboard.classList.remove('hidden');
    teacherEmailDisplay.textContent = teacherEmail;
    loadResults();
  }
}

// Input validation
async function validateInputs() {
  let isValid = true;

  if (!userName.trim()) {
    nameError.classList.remove('hidden');
    nameInput.classList.add('border-red-500');
    isValid = false;
  } else {
    nameError.classList.add('hidden');
    nameInput.classList.remove('border-red-500');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!userEmail.trim() || !emailRegex.test(userEmail)) {
    emailError.classList.remove('hidden');
    emailInput.classList.add('border-red-500');
    isValid = false;
  } else {
    emailError.classList.add('hidden');
    emailInput.classList.remove('border-red-500');
  }

  if (isValid && await hasEmailTakenTest(userEmail)) {
    emailExistsError.classList.remove('hidden');
    emailInput.classList.add('border-red-500');
    isValid = false;
  } else {
    emailExistsError.classList.add('hidden');
  }

  return isValid;
}

// Start quiz
startBtn.addEventListener('click', async () => {
  userName = nameInput.value.trim();
  userEmail = emailInput.value.trim();

  if (!(await validateInputs())) return;

  formContainer.classList.add('hidden');
  quizContainer.classList.remove('hidden');
  startTime = new Date();
  timeLeft = testDuration * 60;
  answers = new Array(questions.length).fill(null);
  saveState();

  isQuizInProgress = true;
  window.addEventListener('beforeunload', handleBeforeUnload);
  window.addEventListener('unload', handleUnload);
  enterFullscreen();
  startTimer();
  loadQuestion();
});

// Timer function
function startTimer() {
  updateTimerDisplay();
  timer = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();
    saveState();

    if (timeLeft <= 0) {
      clearInterval(timer);
      showToast('Time is up! Assessment auto-submitted.', 'error');
      showResult();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  if (timeLeft <= 60) {
    timerEl.classList.remove('bg-red-100', 'text-red-700');
    timerEl.classList.add('bg-red-500', 'text-white');
  } else {
    timerEl.classList.remove('bg-red-500', 'text-white');
    timerEl.classList.add('bg-red-100', 'text-red-700');
  }
}

// Load question
function loadQuestion() {
  if (questions.length === 0) {
    showToast('No questions available.', 'error');
    return;
  }

  const q = questions[currentQuestion];
  questionEl.textContent = q.question;
  optionsEl.innerHTML = '';

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  progressBar.style.width = `${progress}%`;
  currentQEl.textContent = currentQuestion + 1;

  q.options.forEach((option, index) => {
    const optionEl = document.createElement('div');
    optionEl.className = `p-3 border border-gray-300 rounded-md cursor-pointer transition ${answers[currentQuestion] === index ? 'option-selected' : ''}`;
    optionEl.innerHTML = `
      <div class="flex items-center">
        <div class="w-6 h-6 rounded-full border border-gray-400 flex items-center justify-center mr-3 ${answers[currentQuestion] === index ? 'bg-blue-500 border-blue-500' : ''}">
          ${answers[currentQuestion] === index ? '<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-white" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" /></svg>' : ''}
        </div>
        <div>${option}</div>
      </div>
    `;
    optionEl.addEventListener('click', () => selectOption(index));
    optionsEl.appendChild(optionEl);
  });

  prevBtn.disabled = currentQuestion === 0;
  if (currentQuestion === questions.length - 1) {
    nextBtn.classList.add('hidden');
    submitBtn.classList.remove('hidden');
  } else {
    nextBtn.classList.remove('hidden');
    submitBtn.classList.add('hidden');
  }
}

// Select option
function selectOption(index) {
  answers[currentQuestion] = index;
  saveState();
  loadQuestion();
}

// Navigation
nextBtn.addEventListener('click', () => {
  if (answers[currentQuestion] === null) {
    showToast('Please select an answer before proceeding.', 'warning');
    return;
  }
  currentQuestion++;
  saveState();
  loadQuestion();
});

prevBtn.addEventListener('click', () => {
  currentQuestion--;
  saveState();
  loadQuestion();
});

// Submit test
submitBtn.addEventListener('click', () => {
  if (answers[currentQuestion] === null) {
    showToast('Please select an answer before submitting.', 'warning');
    return;
  }
  showResult();
});

// Show result
async function showResult() {
  clearInterval(timer);
  exitFullscreen();
  isQuizInProgress = false;

  window.removeEventListener('beforeunload', handleBeforeUnload);
  window.removeEventListener('unload', handleUnload);

  score = 0;
  answers.forEach((answer, index) => {
    if (answer === questions[index].correct) score++;
  });

  await saveResults();
  localStorage.removeItem('quizState');

  quizContainer.classList.add('hidden');
  resultContainer.classList.remove('hidden');

  resultEl.innerHTML = `
    <div class="bg-gray-50 p-4 rounded-md">
      <div class="grid grid-cols-2 gap-4">
        <div class="text-center">
          <div class="text-3xl font-bold text-blue-600">${score}/${questions.length}</div>
          <div class="text-sm text-gray-600">Correct Answers</div>
        </div>
        <div class="text-center">
          <div class="text-3xl font-bold ${Math.round((score / questions.length) * 100) >= 70 ? 'text-green-600' : 'text-red-600'}">${Math.round((score / questions.length) * 100)}%</div>
          <div class="text-sm text-gray-600">Percentage</div>
        </div>
      </div>
    </div>
    <div class="bg-blue-50 p-4 rounded-md">
      <h2 class="text-lg font-semibold mb-3 text-blue-800">Assessment Complete</h2>
      <p class="text-blue-700">Your answers have been submitted successfully. Only teachers can view detailed results.</p>
    </div>
  `;
}

// Retry button
document.getElementById('retry-btn').addEventListener('click', () => {
  currentQuestion = 0;
  score = 0;
  answers = new Array(questions.length).fill(null);
  timeLeft = testDuration * 60;
  tabSwitchCount = 0;
  isQuizInProgress = false;

  window.removeEventListener('beforeunload', handleBeforeUnload);
  window.removeEventListener('unload', handleUnload);

  nameInput.value = '';
  emailInput.value = '';

  resultContainer.classList.add('hidden');
  formContainer.classList.remove('hidden');
  tabWarningEl.classList.add('hidden');
});

// File upload handling
questionFile.addEventListener('change', (e) => {
  if (e.target.files.length > 0) {
    fileName.textContent = e.target.files[0].name;
  } else {
    fileName.textContent = 'No file chosen';
  }
});

// Process uploaded Word document
uploadQuestionsBtn.addEventListener('click', async () => {
  if (!questionFile.files.length) {
    showToast('Please select a file to upload.', 'warning');
    return;
  }

  const file = questionFile.files[0];
  uploadStatus.textContent = 'Processing document...';
  uploadStatus.classList.remove('hidden', 'text-red-500', 'text-green-500');
  uploadStatus.classList.add('text-blue-500');

  uploadQuestionsBtn.disabled = true;
  uploadQuestionsBtn.innerHTML = '<span class="loading-spinner"></span> Processing...';

  const formData = new FormData();
  formData.append('file', file);
  formData.append('teacherEmail', localStorage.getItem('teacherEmail'));

  try {
    const response = await fetch('http://localhost:3000/api/questions/upload', {
      method: 'POST',
      body: formData
    });
    const data = await response.json();

    if (data.success) {
      questions = await (await fetch('http://localhost:3000/api/questions')).json();
      updateQuestionCount();
      uploadStatus.textContent = `Successfully imported ${data.count} questions!`;
      uploadStatus.classList.remove('text-blue-500', 'text-red-500');
      uploadStatus.classList.add('text-green-500');
      showToast(`Successfully imported ${data.count} questions!`, 'success');
    } else {
      uploadStatus.textContent = data.error;
      uploadStatus.classList.remove('text-blue-500', 'text-green-500');
      uploadStatus.classList.add('text-red-500');
      showToast(data.error, 'error');
    }
  } catch (error) {
    uploadStatus.textContent = 'Error processing document';
    uploadStatus.classList.remove('text-blue-500', 'text-green-500');
    uploadStatus.classList.add('text-red-500');
    showToast('Error processing document. Please try again.', 'error');
  } finally {
    uploadQuestionsBtn.disabled = false;
    uploadQuestionsBtn.textContent = 'Upload Questions';
  }
});

// Parse questions from text (client-side for manual validation)
function parseQuestionsFromText(text) {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line);
  const questions = [];
  let currentQuestion = null;

  for (const line of lines) {
    if (line.match(/^(Q\.|Question\s+\d+\.?|^\d+\.)/i)) {
      if (currentQuestion) questions.push(currentQuestion);
      currentQuestion = {
        question: line.replace(/^(Q\.|Question\s+\d+\.?|^\d+\.)\s*/i, '').trim(),
        options: [],
        correct: null
      };
    } else if (line.match(/^[A-D]\)/) && currentQuestion) {
      const optionText = line.replace(/^[A-D]\)\s*/, '').trim();
      const isCorrect = optionText.includes('[Correct]') || optionText.includes('(Correct)');
      const cleanOption = optionText.replace(/\[Correct\]|\(Correct\)/g, '').trim();

      const optionIndex = currentQuestion.options.length;
      currentQuestion.options.push(cleanOption);
      if (isCorrect) currentQuestion.correct = optionIndex;
    } else if (currentQuestion && currentQuestion.options.length === 0) {
      currentQuestion.question += ' ' + line;
    }
  }

  if (currentQuestion) questions.push(currentQuestion);
  questions.forEach(q => {
    if (q.correct === null && q.options.length > 0) q.correct = 0;
  });

  return questions;
}

// Add question functionality
addQuestionBtn.addEventListener('click', () => {
  const questionDiv = document.createElement('div');
  questionDiv.className = 'question-input bg-white p-4 rounded border border-gray-200';
  questionDiv.innerHTML = `
    <div class="mb-3">
      <label class="block text-sm font-medium text-gray-700 mb-1">Question</label>
      <input type="text" class="w-full p-2 border border-gray-300 rounded" placeholder="Enter question text">
    </div>
    <div class="grid grid-cols-2 gap-3 mb-3">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Option A</label>
        <input type="text" class="w-full p-2 border border-gray-300 rounded" placeholder="Option A">
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Option B</label>
        <input type="text" class="w-full p-2 border border-gray-300 rounded" placeholder="Option B">
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Option C</label>
        <input type="text" class="w-full p-2 border border-gray-300 rounded" placeholder="Option C">
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Option D</label>
        <input type="text" class="w-full p-2 border border-gray-300 rounded" placeholder="Option D">
      </div>
    </div>
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-1">Correct Answer</label>
      <select class="w-full p-2 border border-gray-300 rounded">
        <option value="0">Option A</option>
        <option value="1">Option B</option>
        <option value="2">Option C</option>
        <option value="3">Option D</option>
      </select>
    </div>
    <button class="mt-3 bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 remove-question">
      Remove Question
    </button>
  `;
  manualQuestions.appendChild(questionDiv);
  questionDiv.querySelector('.remove-question').addEventListener('click', () => questionDiv.remove());
});

// Save questions
saveQuestionsBtn.addEventListener('click', async () => {
  const questionInputs = manualQuestions.querySelectorAll('.question-input');
  const newQuestions = [];

  questionInputs.forEach(qDiv => {
    const questionText = qDiv.querySelector('input[type="text"]').value;
    const options = Array.from(qDiv.querySelectorAll('input[placeholder^="Option"]')).map(input => input.value);
    const correctAnswer = parseInt(qDiv.querySelector('select').value);

    if (questionText && options.every(opt => opt) && !isNaN(correctAnswer)) {
      newQuestions.push({
        question: questionText,
        options: options,
        correct: correctAnswer
      });
    }
  });

  if (newQuestions.length === 0) {
    showToast('Please add at least one valid question.', 'warning');
    return;
  }

  try {
    const response = await fetch('http://localhost:3000/api/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questions: newQuestions, teacherEmail: localStorage.getItem('teacherEmail') })
    });
    const data = await response.json();

    if (data.success) {
      questions = newQuestions;
      updateQuestionCount();
      showToast(`Saved ${newQuestions.length} questions successfully!`, 'success');
    } else {
      showToast('Error saving questions.', 'error');
    }
  } catch (error) {
    showToast('Error saving questions. Please try again.', 'error');
  }
});

// Initialize the app
loadState();
document.querySelectorAll('.remove-question').forEach(btn => {
  btn.addEventListener('click', (e) => e.target.closest('.question-input').remove());
});