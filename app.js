/**
 * OmniTranslate - Language Translation Studio logic
 */

// 1. Language Definitions
const LANGUAGES = [
  { code: 'en', name: 'English', voice: 'en-US' },
  { code: 'es', name: 'Spanish', voice: 'es-ES' },
  { code: 'fr', name: 'French', voice: 'fr-FR' },
  { code: 'de', name: 'German', voice: 'de-DE' },
  { code: 'it', name: 'Italian', voice: 'it-IT' },
  { code: 'hi', name: 'Hindi', voice: 'hi-IN' },
  { code: 'gu', name: 'Gujarati', voice: 'gu-IN' },
  { code: 'mr', name: 'Marathi', voice: 'mr-IN' },
  { code: 'ta', name: 'Tamil', voice: 'ta-IN' },
  { code: 'te', name: 'Telugu', voice: 'te-IN' },
  { code: 'bn', name: 'Bengali', voice: 'bn-IN' },
  { code: 'pa', name: 'Punjabi', voice: 'pa-IN' },
  { code: 'zh-CN', name: 'Chinese (Simplified)', voice: 'zh-CN' },
  { code: 'zh-TW', name: 'Chinese (Traditional)', voice: 'zh-TW' },
  { code: 'ja', name: 'Japanese', voice: 'ja-JP' },
  { code: 'ko', name: 'Korean', voice: 'ko-KR' },
  { code: 'pt', name: 'Portuguese', voice: 'pt-PT' },
  { code: 'ru', name: 'Russian', voice: 'ru-RU' },
  { code: 'ar', name: 'Arabic', voice: 'ar-SA' },
  { code: 'tr', name: 'Turkish', voice: 'tr-TR' },
  { code: 'nl', name: 'Dutch', voice: 'nl-NL' },
  { code: 'sv', name: 'Swedish', voice: 'sv-SE' },
  { code: 'pl', name: 'Polish', voice: 'pl-PL' },
  { code: 'vi', name: 'Vietnamese', voice: 'vi-VN' },
  { code: 'th', name: 'Thai', voice: 'th-TH' },
  { code: 'id', name: 'Indonesian', voice: 'id-ID' }
];

// 2. Application State Variables
let currentSourceLang = 'auto'; // 'auto' means Detect Language
let currentTargetLang = 'es'; // default Spanish
let autoTranslateEnabled = true;
let apiProvider = 'google-free'; // 'google-free', 'mymemory', 'libretranslate', 'deepl', 'openai'
let libretranslateUrl = 'https://translate.argosopentech.com';
let apiKeyDeepL = '';
let apiKeyOpenAI = '';

let historyList = [];
let favoritesList = [];
let speechRecognition = null;
let isListening = false;

// 3. Select DOM Elements
const sourcePanel = document.getElementById('source-panel');
const targetPanel = document.getElementById('target-panel');
const sourceText = document.getElementById('source-text');
const targetText = document.getElementById('target-text');
const targetPlaceholder = document.getElementById('target-text-placeholder');
const translationLoader = document.getElementById('translation-loader');
const charCounter = document.getElementById('char-counter').querySelector('.current');

// Controls
const clearBtn = document.getElementById('clear-btn');
const swapBtn = document.getElementById('swap-btn');
const sttBtn = document.getElementById('stt-btn');
const speechListeningIndicator = document.getElementById('speech-listening-indicator');
const ttsBtn = document.getElementById('tts-btn');
const copyBtn = document.getElementById('copy-btn');
const favBtn = document.getElementById('fav-btn');
const translateTriggerBtn = document.getElementById('translate-trigger-btn');

// Theme & Settings
const themeToggle = document.getElementById('theme-toggle');
const settingsToggle = document.getElementById('settings-toggle');
const settingsModal = document.getElementById('settings-modal');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const saveSettingsBtn = document.getElementById('save-settings-btn');
const autoTranslateToggle = document.getElementById('auto-translate-toggle');
const libretranslateUrlGroup = document.getElementById('libretranslate-url-group');
const libretranslateUrlInput = document.getElementById('libretranslate-url');
const apiKeyGroup = document.getElementById('api-key-group');
const apiKeyLabel = document.getElementById('api-key-label');
const apiKeyInput = document.getElementById('api-key');
const apiKeyHelp = document.getElementById('api-key-help');

// Drawer components
const historyPanel = document.getElementById('history-panel');
const favoritesPanel = document.getElementById('favorites-panel');
const historyEmpty = document.getElementById('history-empty');
const favoritesEmpty = document.getElementById('favorites-empty');
const historyListContainer = document.getElementById('history-list-container');
const favoritesListContainer = document.getElementById('favorites-list-container');
const clearShelfBtn = document.getElementById('clear-shelf-btn');

// 4. Initialisation
document.addEventListener('DOMContentLoaded', () => {
  // Load settings & storage from LocalStorage
  loadLocalStorage();
  
  // Populate dropdown lists
  initCustomSelects();
  
  // Setup Speech Recognition
  initSpeechRecognition();

  // Event Listeners
  setupEventListeners();

  // Apply default state classes
  updateUIState();
  
  // Render drawers
  renderHistory();
  renderFavorites();
});

// 5. Setup LocalStorage
function loadLocalStorage() {
  // Theme selection
  const storedTheme = localStorage.getItem('theme');
  if (storedTheme === 'light') {
    document.body.classList.remove('dark-theme');
    document.body.classList.add('light-theme');
    themeToggle.querySelector('span').textContent = 'dark_mode';
  } else {
    document.body.classList.add('dark-theme');
    document.body.classList.remove('light-theme');
    themeToggle.querySelector('span').textContent = 'light_mode';
  }

  // Preferences & Settings
  const savedAutoTranslate = localStorage.getItem('autoTranslate');
  if (savedAutoTranslate !== null) {
    autoTranslateEnabled = savedAutoTranslate === 'true';
    autoTranslateToggle.checked = autoTranslateEnabled;
  }
  
  const savedApi = localStorage.getItem('apiProvider');
  if (savedApi) {
    apiProvider = savedApi;
    const radioInput = document.querySelector(`input[name="api-provider"][value="${apiProvider}"]`);
    if (radioInput) radioInput.checked = true;
  }

  const savedLibreUrl = localStorage.getItem('libretranslateUrl');
  if (savedLibreUrl) {
    libretranslateUrl = savedLibreUrl;
    libretranslateUrlInput.value = libretranslateUrl;
  }

  const savedDeepLKey = localStorage.getItem('apiKeyDeepL');
  if (savedDeepLKey) apiKeyDeepL = savedDeepLKey;

  const savedOpenAIKey = localStorage.getItem('apiKeyOpenAI');
  if (savedOpenAIKey) apiKeyOpenAI = savedOpenAIKey;

  // Initialize visible inputs in modal
  toggleSettingsFields();

  // History & Favorites Lists
  const savedHistory = localStorage.getItem('translationHistory');
  if (savedHistory) {
    try { historyList = JSON.parse(savedHistory); } catch (e) { historyList = []; }
  }
  const savedFavs = localStorage.getItem('translationFavorites');
  if (savedFavs) {
    try { favoritesList = JSON.parse(savedFavs); } catch (e) { favoritesList = []; }
  }
}

// 6. Custom Select Dropdown logic
function initCustomSelects() {
  const sourceOptionsList = document.getElementById('source-options-list');
  const targetOptionsList = document.getElementById('target-options-list');

  // Clear elements
  sourceOptionsList.innerHTML = '';
  targetOptionsList.innerHTML = '';

  // 6a. Populate Source Options (with Auto-Detect)
  const autoDetectOption = document.createElement('div');
  autoDetectOption.className = `select-option ${currentSourceLang === 'auto' ? 'selected' : ''}`;
  autoDetectOption.dataset.code = 'auto';
  autoDetectOption.innerHTML = `
    <span>Auto Detect Language</span>
    <span class="material-symbols-rounded check-icon">check</span>
  `;
  sourceOptionsList.appendChild(autoDetectOption);

  LANGUAGES.forEach(lang => {
    const option = document.createElement('div');
    option.className = `select-option ${currentSourceLang === lang.code ? 'selected' : ''}`;
    option.dataset.code = lang.code;
    option.innerHTML = `
      <span>${lang.name}</span>
      <span class="material-symbols-rounded check-icon">check</span>
    `;
    sourceOptionsList.appendChild(option);
  });

  // 6b. Populate Target Options
  LANGUAGES.forEach(lang => {
    const option = document.createElement('div');
    option.className = `select-option ${currentTargetLang === lang.code ? 'selected' : ''}`;
    option.dataset.code = lang.code;
    option.innerHTML = `
      <span>${lang.name}</span>
      <span class="material-symbols-rounded check-icon">check</span>
    `;
    targetOptionsList.appendChild(option);
  });

  // 6c. Setup Dropdown Trigger Events
  setupDropdownTrigger('source-lang-select');
  setupDropdownTrigger('target-lang-select');
}

function setupDropdownTrigger(selectId) {
  const selectEl = document.getElementById(selectId);
  const trigger = selectEl.querySelector('.select-trigger');
  const searchInput = selectEl.querySelector('.select-search-input');
  const optionsList = selectEl.querySelector('.select-options');

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    // Close other custom selects first
    document.querySelectorAll('.custom-select').forEach(el => {
      if (el.id !== selectId) el.classList.remove('open');
    });
    
    selectEl.classList.toggle('open');
    if (selectEl.classList.contains('open')) {
      searchInput.value = '';
      filterSelectOptions(optionsList, '');
      searchInput.focus();
    }
  });

  // Handle option selection
  optionsList.addEventListener('click', (e) => {
    const option = e.target.closest('.select-option');
    if (!option) return;

    // Toggle selected classes
    optionsList.querySelectorAll('.select-option').forEach(el => el.classList.remove('selected'));
    option.classList.add('selected');

    // Update state
    const code = option.dataset.code;
    const name = option.querySelector('span').textContent;
    
    selectEl.querySelector('.selected-value').textContent = name;
    selectEl.classList.remove('open');

    if (selectId === 'source-lang-select') {
      currentSourceLang = code;
      // Change STT visibility/locale if auto is updated
      if (currentSourceLang !== 'auto') {
        const found = LANGUAGES.find(l => l.code === currentSourceLang);
        if (speechRecognition && found) speechRecognition.lang = found.voice;
      }
    } else {
      currentTargetLang = code;
    }

    // Auto-translate if text present
    if (sourceText.value.trim().length > 0) {
      performTranslation();
    }
  });

  // Handle dropdown search filter
  searchInput.addEventListener('input', (e) => {
    filterSelectOptions(optionsList, e.target.value.toLowerCase());
  });

  // Handle focus loss
  selectEl.addEventListener('blur', (e) => {
    // Small timeout to allow option click to register
    setTimeout(() => {
      if (!selectEl.contains(document.activeElement)) {
        selectEl.classList.remove('open');
      }
    }, 150);
  });
}

function filterSelectOptions(optionsContainer, query) {
  const options = optionsContainer.querySelectorAll('.select-option');
  options.forEach(option => {
    const text = option.querySelector('span').textContent.toLowerCase();
    if (text.includes(query)) {
      option.style.display = 'flex';
    } else {
      option.style.display = 'none';
    }
  });
}

// 7. Event Listeners Config
function setupEventListeners() {
  // Source text character count & typing translation trigger
  sourceText.addEventListener('input', () => {
    const text = sourceText.value;
    charCounter.textContent = text.length;
    
    if (text.trim() === '') {
      clearTranslationDisplay();
    } else if (autoTranslateEnabled) {
      debouncedTranslate();
    }
  });

  // Clear source panel
  clearBtn.addEventListener('click', () => {
    sourceText.value = '';
    charCounter.textContent = '0';
    clearTranslationDisplay();
    sourceText.focus();
  });

  // Swap Languages Action
  swapBtn.addEventListener('click', () => {
    // If source language is 'auto', we cannot swap unless we have detected a language.
    // However, if we do have a detected language name, we can switch, or block swap for 'auto'
    if (currentSourceLang === 'auto') {
      showToast('Cannot swap with "Detect Language". Select a language first.', 'danger');
      return;
    }

    // Rotate arrow effect
    const arrow = swapBtn.querySelector('span');
    arrow.style.transform = arrow.style.transform === 'rotate(180deg)' ? 'rotate(0deg)' : 'rotate(180deg)';

    // Swap codes
    const tempCode = currentSourceLang;
    currentSourceLang = currentTargetLang;
    currentTargetLang = tempCode;

    // Swap textarea values
    const tempText = sourceText.value;
    sourceText.value = targetText.textContent;
    targetText.textContent = tempText;

    // Refresh custom selects visually
    updateSelectLabel('source-lang-select', currentSourceLang);
    updateSelectLabel('target-lang-select', currentTargetLang);

    // Swap TTS/STT states and trigger new translation if needed
    if (sourceText.value.trim().length > 0) {
      performTranslation();
    } else {
      clearTranslationDisplay();
    }
  });

  // Voice Input (Speech-to-Text)
  sttBtn.addEventListener('click', () => {
    if (!speechRecognition) {
      showToast('Speech Recognition not supported in this browser. Try Chrome/Edge.', 'danger');
      return;
    }
    
    if (isListening) {
      speechRecognition.stop();
    } else {
      // Pick voice locale
      if (currentSourceLang !== 'auto') {
        const found = LANGUAGES.find(l => l.code === currentSourceLang);
        if (found) speechRecognition.lang = found.voice;
      } else {
        speechRecognition.lang = 'en-US'; // fallback
      }

      try {
        speechRecognition.start();
      } catch (e) {
        showToast('Error starting speech recognition: ' + e.message, 'danger');
      }
    }
  });

  // Copy output to clipboard
  copyBtn.addEventListener('click', () => {
    const text = targetText.textContent;
    if (!text) return;

    navigator.clipboard.writeText(text)
      .then(() => {
        showToast('Translation copied to clipboard!', 'success');
        // Visual indicator on copy button
        const copyIcon = copyBtn.querySelector('.material-symbols-rounded');
        copyIcon.textContent = 'done';
        copyBtn.classList.add('active');
        setTimeout(() => {
          copyIcon.textContent = 'content_copy';
          copyBtn.classList.remove('active');
        }, 1500);
      })
      .catch(err => {
        showToast('Failed to copy text: ' + err, 'danger');
      });
  });

  // Text-To-Speech Output Playback
  ttsBtn.addEventListener('click', () => {
    const text = targetText.textContent;
    if (!text) return;
    speakText(text, currentTargetLang);
  });

  // Save/Star Translation
  favBtn.addEventListener('click', () => {
    const sText = sourceText.value.trim();
    const tText = targetText.textContent.trim();
    if (!sText || !tText) return;

    // Check if already in favorites
    const index = favoritesList.findIndex(item => 
      item.sourceText.toLowerCase() === sText.toLowerCase() && 
      item.sourceLang === currentSourceLang && 
      item.targetLang === currentTargetLang
    );

    const favIcon = favBtn.querySelector('.material-symbols-rounded');

    if (index > -1) {
      // Remove it
      favoritesList.splice(index, 1);
      localStorage.setItem('translationFavorites', JSON.stringify(favoritesList));
      favIcon.textContent = 'star';
      favIcon.style.color = '';
      favBtn.classList.remove('active');
      showToast('Removed from saved translations', 'success');
    } else {
      // Add it
      const item = {
        id: 'fav_' + Date.now(),
        sourceText: sText,
        translatedText: tText,
        sourceLang: currentSourceLang,
        targetLang: currentTargetLang,
        timestamp: new Date().toISOString()
      };
      favoritesList.unshift(item);
      localStorage.setItem('translationFavorites', JSON.stringify(favoritesList));
      favIcon.textContent = 'star';
      favIcon.style.color = '#fbbf24';
      favBtn.classList.add('active');
      showToast('Added to saved translations', 'success');
    }
    
    renderFavorites();
  });

  // Manual Trigger translation button
  translateTriggerBtn.addEventListener('click', () => {
    if (sourceText.value.trim().length > 0) {
      performTranslation();
    } else {
      showToast('Please enter some text to translate.', 'danger');
    }
  });

  // Theme Toggle Button
  themeToggle.addEventListener('click', () => {
    const icon = themeToggle.querySelector('span');
    if (document.body.classList.contains('dark-theme')) {
      document.body.classList.remove('dark-theme');
      document.body.classList.add('light-theme');
      icon.textContent = 'dark_mode';
      localStorage.setItem('theme', 'light');
      showToast('Switched to light theme', 'success');
    } else {
      document.body.classList.remove('light-theme');
      document.body.classList.add('dark-theme');
      icon.textContent = 'light_mode';
      localStorage.setItem('theme', 'dark');
      showToast('Switched to dark theme', 'success');
    }
  });

  // Settings Modal Controls
  settingsToggle.addEventListener('click', () => {
    toggleSettingsFields();
    settingsModal.classList.add('open');
  });

  closeSettingsBtn.addEventListener('click', () => {
    settingsModal.classList.remove('open');
  });

  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
      settingsModal.classList.remove('open');
    }
  });

  // Form toggle interactions
  document.querySelectorAll('input[name="api-provider"]').forEach(radio => {
    radio.addEventListener('change', toggleSettingsFields);
  });

  saveSettingsBtn.addEventListener('click', () => {
    // Save autoTranslate
    autoTranslateEnabled = autoTranslateToggle.checked;
    localStorage.setItem('autoTranslate', autoTranslateEnabled);

    // Save provider
    const selectedProvider = document.querySelector('input[name="api-provider"]:checked').value;
    apiProvider = selectedProvider;
    localStorage.setItem('apiProvider', apiProvider);

    // Save custom url
    libretranslateUrl = libretranslateUrlInput.value.trim();
    localStorage.setItem('libretranslateUrl', libretranslateUrl);

    // Save keys based on selection
    if (apiProvider === 'deepl') {
      apiKeyDeepL = apiKeyInput.value.trim();
      localStorage.setItem('apiKeyDeepL', apiKeyDeepL);
    } else if (apiProvider === 'openai') {
      apiKeyOpenAI = apiKeyInput.value.trim();
      localStorage.setItem('apiKeyOpenAI', apiKeyOpenAI);
    }

    settingsModal.classList.remove('open');
    showToast('Settings saved successfully!', 'success');

    // Re-translate if text is present
    if (sourceText.value.trim().length > 0) {
      performTranslation();
    }
  });

  // Drawer Tabs switching
  document.querySelectorAll('.drawer-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.drawer-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetTab = btn.dataset.tab;
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      document.getElementById(`${targetTab}-panel`).classList.add('active');
    });
  });

  // Drawer Shelf clearing
  clearShelfBtn.addEventListener('click', () => {
    const activeTab = document.querySelector('.drawer-tab-btn.active').dataset.tab;
    if (activeTab === 'history') {
      if (confirm('Clear all translation history?')) {
        historyList = [];
        localStorage.setItem('translationHistory', JSON.stringify(historyList));
        renderHistory();
        showToast('History cleared', 'success');
      }
    } else {
      if (confirm('Clear all saved/starred translations?')) {
        favoritesList = [];
        localStorage.setItem('translationFavorites', JSON.stringify(favoritesList));
        renderFavorites();
        
        // Reset the active star icon if relevant
        const favIcon = favBtn.querySelector('.material-symbols-rounded');
        favIcon.textContent = 'star';
        favIcon.style.color = '';
        favBtn.classList.remove('active');
        
        showToast('Saved list cleared', 'success');
      }
    }
  });
}

function toggleSettingsFields() {
  const selectedProvider = document.querySelector('input[name="api-provider"]:checked').value;
  
  // Toggle LibreTranslate field
  if (selectedProvider === 'libretranslate') {
    libretranslateUrlGroup.style.display = 'flex';
  } else {
    libretranslateUrlGroup.style.display = 'none';
  }

  // Toggle API Key fields
  if (selectedProvider === 'deepl' || selectedProvider === 'openai') {
    apiKeyGroup.style.display = 'flex';
    if (selectedProvider === 'deepl') {
      apiKeyLabel.textContent = 'DeepL API Key';
      apiKeyInput.placeholder = 'Paste your DeepL API key (e.g. 123456-dfa2...)';
      apiKeyInput.value = apiKeyDeepL;
      apiKeyHelp.textContent = 'Works with both Free and Pro DeepL API accounts.';
    } else {
      apiKeyLabel.textContent = 'OpenAI API Key';
      apiKeyInput.placeholder = 'Paste your OpenAI API key (e.g. sk-proj-...)';
      apiKeyInput.value = apiKeyOpenAI;
      apiKeyHelp.textContent = 'Requires an active OpenAI platform key with credit/usage allowance.';
    }
  } else {
    apiKeyGroup.style.display = 'none';
  }
}

// 8. Custom Select DOM Helpers
function updateSelectLabel(selectId, code) {
  const selectEl = document.getElementById(selectId);
  const labelSpan = selectEl.querySelector('.selected-value');
  const optionsList = selectEl.querySelector('.select-options');

  // Reset selected state visually
  optionsList.querySelectorAll('.select-option').forEach(opt => {
    if (opt.dataset.code === code) {
      opt.classList.add('selected');
      labelSpan.textContent = opt.querySelector('span').textContent;
    } else {
      opt.classList.remove('selected');
    }
  });
}

function updateUIState() {
  updateSelectLabel('source-lang-select', currentSourceLang);
  updateSelectLabel('target-lang-select', currentTargetLang);
}

// 9. Speech-to-Text (Voice Recognition)
function initSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return;

  speechRecognition = new SpeechRecognition();
  speechRecognition.continuous = false;
  speechRecognition.interimResults = false;

  speechRecognition.onstart = () => {
    isListening = true;
    sttBtn.classList.add('active');
    speechListeningIndicator.style.display = 'inline-block';
    showToast('Speech recognition active. Speak now...', 'success');
  };

  speechRecognition.onresult = (e) => {
    const transcript = e.results[0][0].transcript;
    if (transcript) {
      // Append text
      const separator = sourceText.value.trim() ? ' ' : '';
      sourceText.value = sourceText.value.trim() + separator + transcript;
      
      // Update counts
      charCounter.textContent = sourceText.value.length;

      // Translate
      if (autoTranslateEnabled) {
        performTranslation();
      }
    }
  };

  speechRecognition.onerror = (e) => {
    console.error('Speech Recognition error', e);
    if (e.error === 'not-allowed') {
      showToast('Microphone access blocked. Enable permissions in settings.', 'danger');
    } else {
      showToast('Voice input error: ' + e.error, 'danger');
    }
  };

  speechRecognition.onend = () => {
    isListening = false;
    sttBtn.classList.remove('active');
    speechListeningIndicator.style.display = 'none';
  };
}

// 10. Text-to-Speech (Speaker synthesis)
function speakText(text, langCode) {
  if (!window.speechSynthesis) {
    showToast('Text-To-Speech not supported in this browser.', 'danger');
    return;
  }

  // Cancel any ongoing speaking
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  
  // Set language properties
  const found = LANGUAGES.find(l => l.code === langCode);
  if (found) {
    utterance.lang = found.voice;
  } else {
    utterance.lang = langCode;
  }

  // Trigger TTS loader/speaker active styles if desired, standard events are:
  utterance.onstart = () => {
    ttsBtn.classList.add('active');
  };

  utterance.onend = () => {
    ttsBtn.classList.remove('active');
  };

  utterance.onerror = (e) => {
    console.error('TTS error', e);
    ttsBtn.classList.remove('active');
    showToast('Error playing audio: ' + e.error, 'danger');
  };

  window.speechSynthesis.speak(utterance);
}

// Helper: Debounce function
function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
}

// 11. Translation Core Logic
const debouncedTranslate = debounce(() => {
  if (sourceText.value.trim().length > 0) {
    performTranslation();
  }
}, 600);

function clearTranslationDisplay() {
  targetText.textContent = '';
  targetPlaceholder.style.display = 'block';
  ttsBtn.disabled = true;
  copyBtn.disabled = true;
  favBtn.disabled = true;
  
  // Reset star color
  const favIcon = favBtn.querySelector('.material-symbols-rounded');
  favIcon.textContent = 'star';
  favIcon.style.color = '';
  favBtn.classList.remove('active');
}

async function performTranslation() {
  const queryText = sourceText.value.trim();
  if (!queryText) {
    clearTranslationDisplay();
    return;
  }

  // Set visual loading skeleton
  targetPlaceholder.style.display = 'none';
  targetText.style.display = 'none';
  translationLoader.style.display = 'flex';
  
  // Disable actions during load
  ttsBtn.disabled = true;
  copyBtn.disabled = true;
  favBtn.disabled = true;

  try {
    let resultText = '';
    
    // Choose API
    if (apiProvider === 'google-free') {
      resultText = await translateWithGoogleFree(queryText, currentSourceLang, currentTargetLang);
    } else if (apiProvider === 'mymemory') {
      resultText = await translateWithMyMemory(queryText, currentSourceLang, currentTargetLang);
    } else if (apiProvider === 'libretranslate') {
      resultText = await translateWithLibreTranslate(queryText, currentSourceLang, currentTargetLang);
    } else if (apiProvider === 'deepl') {
      resultText = await translateWithDeepL(queryText, currentSourceLang, currentTargetLang);
    } else if (apiProvider === 'openai') {
      resultText = await translateWithOpenAI(queryText, currentSourceLang, currentTargetLang);
    }

    if (resultText) {
      targetText.textContent = resultText;
      targetText.style.display = 'block';
      
      // Enable actions
      ttsBtn.disabled = false;
      copyBtn.disabled = false;
      favBtn.disabled = false;

      // Update Favorites icon highlight depending on if it's already saved
      const index = favoritesList.findIndex(item => 
        item.sourceText.toLowerCase() === queryText.toLowerCase() && 
        item.sourceLang === currentSourceLang && 
        item.targetLang === currentTargetLang
      );
      const favIcon = favBtn.querySelector('.material-symbols-rounded');
      if (index > -1) {
        favIcon.style.color = '#fbbf24';
        favBtn.classList.add('active');
      } else {
        favIcon.style.color = '';
        favBtn.classList.remove('active');
      }

      // Add to translation history (only if it's new)
      addHistoryRecord(queryText, resultText, currentSourceLang, currentTargetLang);
    }
  } catch (error) {
    console.error('Translation error', error);
    showToast('Translation request failed: ' + error.message, 'danger');
    targetPlaceholder.style.display = 'block';
    targetPlaceholder.textContent = 'Translation failed. Please try again.';
  } finally {
    translationLoader.style.display = 'none';
  }
}

// 11a. Google Free API Integration (translate.googleapis.com)
async function translateWithGoogleFree(text, source, target) {
  // sl = auto will trigger automatic language detection by Google
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${source}&tl=${target}&dt=t&q=${encodeURIComponent(text)}`;
  
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Google service returned status ${response.status}`);
  
  const data = await response.json();
  
  // Parse response structure
  let result = '';
  if (data && data[0]) {
    result = data[0].map(part => part[0]).join('');
  }

  // Update Detect Language label if it auto-detected the source
  if (source === 'auto' && data[2]) {
    const detectedCode = data[2];
    const foundLang = LANGUAGES.find(l => l.code === detectedCode);
    const labelText = foundLang ? `Detected: ${foundLang.name}` : `Detected: ${detectedCode.toUpperCase()}`;
    document.getElementById('source-lang-select').querySelector('.selected-value').textContent = labelText;
  }

  return result;
}

// 11b. MyMemory API Integration (api.mymemory.translated.net)
async function translateWithMyMemory(text, source, target) {
  const srcCode = source === 'auto' ? 'auto' : source;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${srcCode}|${target}`;
  
  const response = await fetch(url);
  if (!response.ok) throw new Error(`MyMemory returned status ${response.status}`);
  
  const data = await response.json();
  
  if (data.responseStatus !== 200) {
    throw new Error(data.responseDetails || 'MyMemory query error');
  }

  // Update Detect Language label if auto
  if (source === 'auto' && data.responseData && data.responseData.matchedLangs) {
    // match language comes back sometimes
    // MyMemory returns auto matches. Since it's limited, we can check details
  }

  return data.responseData.translatedText;
}

// 11c. LibreTranslate API Integration
async function translateWithLibreTranslate(text, source, target) {
  const url = `${libretranslateUrl}/translate`;
  
  // Map 'auto' to 'auto' for LibreTranslate
  const response = await fetch(url, {
    method: 'POST',
    body: JSON.stringify({
      q: text,
      source: source === 'auto' ? 'auto' : source,
      target: target,
      format: 'text'
    }),
    headers: { 'Content-Type': 'application/json' }
  });

  if (!response.ok) {
    let errMsg = `LibreTranslate instance returned status ${response.status}`;
    try {
      const errorJson = await response.json();
      if (errorJson.error) errMsg = errorJson.error;
    } catch(e) {}
    throw new Error(errMsg);
  }

  const data = await response.json();
  
  // Auto detect handling for LibreTranslate
  if (source === 'auto' && data.detectedLanguage) {
    const detectedCode = data.detectedLanguage.language;
    const foundLang = LANGUAGES.find(l => l.code === detectedCode);
    const labelText = foundLang ? `Detected: ${foundLang.name}` : `Detected: ${detectedCode.toUpperCase()}`;
    document.getElementById('source-lang-select').querySelector('.selected-value').textContent = labelText;
  }

  return data.translatedText;
}

// 11d. DeepL API Integration
async function translateWithDeepL(text, source, target) {
  if (!apiKeyDeepL) {
    throw new Error("DeepL API Key is missing. Please set it in Settings.");
  }
  
  const isFreeKey = apiKeyDeepL.endsWith(':fx');
  const url = isFreeKey 
    ? 'https://api-free.deepl.com/v2/translate' 
    : 'https://api.deepl.com/v2/translate';
    
  const params = {
    text: [text],
    target_lang: target.toUpperCase()
  };
  if (source !== 'auto') {
    params.source_lang = source.toUpperCase();
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `DeepL-Auth-Key ${apiKeyDeepL}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(params)
  });

  if (!response.ok) {
    let errMsg = `DeepL returned status ${response.status}`;
    try {
      const errorJson = await response.json();
      if (errorJson.message) errMsg = errorJson.message;
    } catch(e) {}
    throw new Error(errMsg);
  }

  const data = await response.json();
  
  // Auto detect handling for DeepL
  if (source === 'auto' && data.translations && data.translations[0]) {
    const detectedCode = data.translations[0].detected_source_language.toLowerCase();
    const foundLang = LANGUAGES.find(l => l.code === detectedCode);
    const labelText = foundLang ? `Detected: ${foundLang.name}` : `Detected: ${detectedCode.toUpperCase()}`;
    document.getElementById('source-lang-select').querySelector('.selected-value').textContent = labelText;
  }

  return data.translations && data.translations[0] ? data.translations[0].text : '';
}

// 11e. OpenAI GPT Translation Integration
async function translateWithOpenAI(text, source, target) {
  if (!apiKeyOpenAI) {
    throw new Error("OpenAI API Key is missing. Please set it in Settings.");
  }

  const url = 'https://api.openai.com/v1/chat/completions';
  
  const sourceName = source === 'auto' ? 'detect automatically' : (LANGUAGES.find(l => l.code === source)?.name || source);
  const targetName = LANGUAGES.find(l => l.code === target)?.name || target;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKeyOpenAI}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a professional, accurate translator. Translate the text from the source language to the target language. Preserve formatting, tone, and slang. Output ONLY the raw translated text, with no explanations, introductions, wrapper quotes or code blocks.'
        },
        {
          role: 'user',
          content: `Source Language: ${sourceName}\nTarget Language: ${targetName}\nText to Translate:\n${text}`
        }
      ],
      temperature: 0.3
    })
  });

  if (!response.ok) {
    let errMsg = `OpenAI returned status ${response.status}`;
    try {
      const errorJson = await response.json();
      if (errorJson.error && errorJson.error.message) errMsg = errorJson.error.message;
    } catch(e) {}
    throw new Error(errMsg);
  }

  const data = await response.json();
  const result = data.choices && data.choices[0] ? data.choices[0].message.content.trim() : '';

  if (source === 'auto') {
    document.getElementById('source-lang-select').querySelector('.selected-value').textContent = 'Detected by GPT';
  }

  return result;
}

// 12. History Records Logic
function addHistoryRecord(sourceTxt, targetTxt, sLang, tLang) {
  // Prevent duplicate consecutive entries
  if (historyList.length > 0) {
    const first = historyList[0];
    if (first.sourceText.toLowerCase() === sourceTxt.toLowerCase() && 
        first.sourceLang === sLang && 
        first.targetLang === tLang) {
      return;
    }
  }

  const record = {
    id: 'hist_' + Date.now(),
    sourceText: sourceTxt,
    translatedText: targetTxt,
    sourceLang: sLang,
    targetLang: tLang,
    timestamp: new Date().toISOString()
  };

  // Add to beginning of array
  historyList.unshift(record);

  // Keep limit to 20
  if (historyList.length > 20) {
    historyList.pop();
  }

  localStorage.setItem('translationHistory', JSON.stringify(historyList));
  renderHistory();
}

function renderHistory() {
  historyListContainer.innerHTML = '';
  
  if (historyList.length === 0) {
    historyEmpty.style.display = 'flex';
    historyListContainer.style.display = 'none';
    return;
  }

  historyEmpty.style.display = 'none';
  historyListContainer.style.display = 'flex';
  historyListContainer.className = 'item-list';

  historyList.forEach(item => {
    const sourceName = item.sourceLang === 'auto' ? 'Auto' : (LANGUAGES.find(l => l.code === item.sourceLang)?.name || item.sourceLang.toUpperCase());
    const targetName = LANGUAGES.find(l => l.code === item.targetLang)?.name || item.targetLang.toUpperCase();
    
    // Check if this item is in favorites
    const isFav = favoritesList.some(fav => 
      fav.sourceText.toLowerCase() === item.sourceText.toLowerCase() && 
      fav.sourceLang === item.sourceLang && 
      fav.targetLang === item.targetLang
    );

    const div = document.createElement('div');
    div.className = 'translation-item';
    div.dataset.id = item.id;
    div.innerHTML = `
      <div class="item-content-wrapper">
        <div class="item-languages">
          ${sourceName} <span class="material-symbols-rounded">arrow_right_alt</span> ${targetName}
        </div>
        <div class="item-text-source">${escapeHTML(item.sourceText)}</div>
        <div class="item-text-target">${escapeHTML(item.translatedText)}</div>
      </div>
      <div class="item-actions">
        <button class="item-action-btn toggle-star-btn ${isFav ? 'star-active' : ''}" title="${isFav ? 'Unsave' : 'Save'}">
          <span class="material-symbols-rounded">${isFav ? 'star' : 'star_border'}</span>
        </button>
        <button class="item-action-btn delete-item-btn" title="Delete record">
          <span class="material-symbols-rounded">delete</span>
        </button>
      </div>
    `;

    // Click item content to reload translation
    div.querySelector('.item-content-wrapper').addEventListener('click', () => {
      loadTranslationRecord(item);
    });

    // Delete button click
    div.querySelector('.delete-item-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteHistoryItem(item.id);
    });

    // Toggle star favorite click
    div.querySelector('.toggle-star-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavoriteFromItem(item);
    });

    historyListContainer.appendChild(div);
  });
}

function deleteHistoryItem(id) {
  historyList = historyList.filter(item => item.id !== id);
  localStorage.setItem('translationHistory', JSON.stringify(historyList));
  renderHistory();
  showToast('Item deleted from history', 'success');
}

function toggleFavoriteFromItem(item) {
  const index = favoritesList.findIndex(fav => 
    fav.sourceText.toLowerCase() === item.sourceText.toLowerCase() && 
    fav.sourceLang === item.sourceLang && 
    fav.targetLang === item.targetLang
  );

  if (index > -1) {
    // Remove
    favoritesList.splice(index, 1);
    showToast('Removed from saved translations', 'success');
  } else {
    // Add
    const favItem = {
      id: 'fav_' + Date.now(),
      sourceText: item.sourceText,
      translatedText: item.translatedText,
      sourceLang: item.sourceLang,
      targetLang: item.targetLang,
      timestamp: new Date().toISOString()
    };
    favoritesList.unshift(favItem);
    showToast('Added to saved translations', 'success');
  }
  
  localStorage.setItem('translationFavorites', JSON.stringify(favoritesList));
  renderFavorites();
  renderHistory(); // Refresh history star states
  
  // Update currently displayed translation star state if it matches
  if (sourceText.value.trim().toLowerCase() === item.sourceText.toLowerCase()) {
    const isNowFav = index === -1; // was added
    const favIcon = favBtn.querySelector('.material-symbols-rounded');
    if (isNowFav) {
      favIcon.style.color = '#fbbf24';
      favBtn.classList.add('active');
    } else {
      favIcon.style.color = '';
      favBtn.classList.remove('active');
    }
  }
}

// 13. Favorites Drawer Logic
function renderFavorites() {
  favoritesListContainer.innerHTML = '';
  
  if (favoritesList.length === 0) {
    favoritesEmpty.style.display = 'flex';
    favoritesListContainer.style.display = 'none';
    return;
  }

  favoritesEmpty.style.display = 'none';
  favoritesListContainer.style.display = 'flex';
  favoritesListContainer.className = 'item-list';

  favoritesList.forEach(item => {
    const sourceName = item.sourceLang === 'auto' ? 'Auto' : (LANGUAGES.find(l => l.code === item.sourceLang)?.name || item.sourceLang.toUpperCase());
    const targetName = LANGUAGES.find(l => l.code === item.targetLang)?.name || item.targetLang.toUpperCase();

    const div = document.createElement('div');
    div.className = 'translation-item';
    div.dataset.id = item.id;
    div.innerHTML = `
      <div class="item-content-wrapper">
        <div class="item-languages">
          ${sourceName} <span class="material-symbols-rounded">arrow_right_alt</span> ${targetName}
        </div>
        <div class="item-text-source">${escapeHTML(item.sourceText)}</div>
        <div class="item-text-target">${escapeHTML(item.translatedText)}</div>
      </div>
      <div class="item-actions">
        <button class="item-action-btn delete-fav-btn" title="Unsave">
          <span class="material-symbols-rounded" style="color: #fbbf24;">star</span>
        </button>
      </div>
    `;

    // Click item content to reload translation
    div.querySelector('.item-content-wrapper').addEventListener('click', () => {
      loadTranslationRecord(item);
    });

    // Star/Delete button click
    div.querySelector('.delete-fav-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteFavoriteItem(item.id);
    });

    favoritesListContainer.appendChild(div);
  });
}

function deleteFavoriteItem(id) {
  const item = favoritesList.find(i => i.id === id);
  favoritesList = favoritesList.filter(i => i.id !== id);
  localStorage.setItem('translationFavorites', JSON.stringify(favoritesList));
  renderFavorites();
  renderHistory(); // Refresh history stars
  showToast('Removed from saved translations', 'success');

  // Reset star color on workspace if matching
  if (item && sourceText.value.trim().toLowerCase() === item.sourceText.toLowerCase()) {
    const favIcon = favBtn.querySelector('.material-symbols-rounded');
    favIcon.textContent = 'star';
    favIcon.style.color = '';
    favBtn.classList.remove('active');
  }
}

// 14. Action loading a record
function loadTranslationRecord(item) {
  sourceText.value = item.sourceText;
  charCounter.textContent = item.sourceText.length;
  targetPlaceholder.style.display = 'none';
  targetText.style.display = 'block';
  targetText.textContent = item.translatedText;

  currentSourceLang = item.sourceLang;
  currentTargetLang = item.targetLang;

  updateUIState();

  // Enable action buttons
  ttsBtn.disabled = false;
  copyBtn.disabled = false;
  favBtn.disabled = false;

  // Star status highlight
  const isStarred = favoritesList.some(fav => 
    fav.sourceText.toLowerCase() === item.sourceText.toLowerCase() && 
    fav.sourceLang === item.sourceLang && 
    fav.targetLang === item.targetLang
  );
  const favIcon = favBtn.querySelector('.material-symbols-rounded');
  if (isStarred) {
    favIcon.style.color = '#fbbf24';
    favBtn.classList.add('active');
  } else {
    favIcon.style.color = '';
    favBtn.classList.remove('active');
  }

  showToast('Translation record loaded', 'success');
}

// 15. Helper Utilities
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// Custom Toast notification loader
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icon = document.createElement('span');
  icon.className = 'material-symbols-rounded icon';
  icon.textContent = type === 'success' ? 'check_circle' : 'error';
  
  const text = document.createElement('span');
  text.textContent = message;
  
  toast.appendChild(icon);
  toast.appendChild(text);
  container.appendChild(toast);
  
  // Auto remove toast after 3s
  setTimeout(() => {
    toast.classList.add('removing');
    // Remove from DOM after transition completes (300ms)
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}
