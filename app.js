// LingoCue - Travel Translation PWA
// Core Application Logic

(function () {
    'use strict';

    // ===== Country to Language Mapping =====
    const COUNTRY_LANGUAGE_MAP = {
        // Spanish-speaking (Spain, Mexico, LatAm)
        'ES': 'Spanish', 'MX': 'Spanish', 'AR': 'Spanish', 'CO': 'Spanish',
        'PE': 'Spanish', 'CL': 'Spanish', 'EC': 'Spanish', 'GT': 'Spanish',
        'CU': 'Spanish', 'BO': 'Spanish', 'DO': 'Spanish', 'HN': 'Spanish',
        'PY': 'Spanish', 'SV': 'Spanish', 'NI': 'Spanish', 'CR': 'Spanish',
        'PA': 'Spanish', 'UY': 'Spanish', 'PR': 'Spanish', 'VE': 'Spanish',
        // French-speaking
        'FR': 'French', 'BE': 'French', 'CH': 'French', 'LU': 'French',
        'MC': 'French', 'SN': 'French', 'CI': 'French', 'ML': 'French',
        // Mandarin Chinese
        'CN': 'Mandarin', 'TW': 'Mandarin', 'SG': 'Mandarin', 'HK': 'Mandarin',
        // Hindi (India)
        'IN': 'Hindi',
        // Italian
        'IT': 'Italian', 'SM': 'Italian', 'VA': 'Italian',
        // German-speaking
        'DE': 'German', 'AT': 'German', 'LI': 'German',
        // Japanese
        'JP': 'Japanese',
        // Thai
        'TH': 'Thai',
        // Portuguese-speaking
        'PT': 'Portuguese', 'BR': 'Portuguese', 'AO': 'Portuguese', 'MZ': 'Portuguese',
        // Turkish
        'TR': 'Turkish',
        // Greek
        'GR': 'Greek', 'CY': 'Greek',
        // Arabic-speaking
        'SA': 'Arabic', 'AE': 'Arabic', 'EG': 'Arabic', 'MA': 'Arabic',
        'TN': 'Arabic', 'JO': 'Arabic', 'LB': 'Arabic', 'QA': 'Arabic',
        'KW': 'Arabic', 'BH': 'Arabic', 'OM': 'Arabic',
        // Russian-speaking
        'RU': 'Russian', 'BY': 'Russian', 'KZ': 'Russian', 'KG': 'Russian'
    };

    // ===== State =====
    let languageData = null;
    let selectedLanguage = '';
    let selectedCategory = 'all';
    let searchQuery = '';

    // ===== DOM Elements =====
    const languageSelect = document.getElementById('language-select');
    const searchInput = document.getElementById('search-input');
    const categoriesNav = document.getElementById('categories');
    const cardsContainer = document.getElementById('cards-container');
    const showModeOverlay = document.getElementById('show-mode-overlay');
    const showModeText = document.getElementById('show-mode-text');
    const showModePhonetic = document.getElementById('show-mode-phonetic');
    const closeShowMode = document.getElementById('close-show-mode');
    const themeToggle = document.getElementById('theme-toggle');
    const themeIconLight = document.getElementById('theme-icon-light');
    const themeIconDark = document.getElementById('theme-icon-dark');

    // ===== Initialize =====
    async function init() {
        try {
            initTheme();
            await loadLanguageData();
            populateLanguageDropdown();
            setupEventListeners();
            registerServiceWorker();

            // Try auto-detecting language based on location
            await autoDetectLanguage();
        } catch (error) {
            console.error('Failed to initialize app:', error);
            showError('Failed to load language data. Please refresh the page.');
        }
    }

    // ===== Auto-Detect Language Based on Location =====
    async function autoDetectLanguage() {
        // Check if user has manually selected a language before
        const savedLanguage = localStorage.getItem('selectedLanguage');
        if (savedLanguage && languageData.translations[savedLanguage]) {
            setLanguage(savedLanguage);
            return;
        }

        // Check if we have a cached detected language
        const cachedLanguage = localStorage.getItem('detectedLanguage');
        if (cachedLanguage && languageData.translations[cachedLanguage]) {
            setLanguage(cachedLanguage);
            return;
        }

        // Try to detect location
        if (!('geolocation' in navigator)) {
            console.log('Geolocation not supported');
            return;
        }

        try {
            const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    timeout: 5000,
                    maximumAge: 86400000 // Cache for 24 hours
                });
            });

            const { latitude, longitude } = position.coords;

            // Use BigDataCloud's free reverse geocoding (no API key needed)
            const response = await fetch(
                `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
            );

            if (!response.ok) throw new Error('Geocoding failed');

            const data = await response.json();
            const countryCode = data.countryCode;

            console.log('Detected country:', countryCode, data.countryName);

            // Map country to language
            const detectedLanguage = COUNTRY_LANGUAGE_MAP[countryCode];

            if (detectedLanguage && languageData.translations[detectedLanguage]) {
                localStorage.setItem('detectedLanguage', detectedLanguage);
                setLanguage(detectedLanguage);
                console.log('Auto-selected language:', detectedLanguage);
            }
        } catch (error) {
            // Silent fail - user can select manually
            console.log('Location detection skipped:', error.message);
        }
    }

    // ===== Set Language =====
    function setLanguage(language) {
        selectedLanguage = language;
        languageSelect.value = language;
        renderCards();
    }

    // ===== Theme Management =====
    function initTheme() {
        // Check for saved theme preference, otherwise use system preference
        const savedTheme = localStorage.getItem('theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
            document.documentElement.classList.add('dark');
            updateThemeIcon(true);
        } else {
            document.documentElement.classList.remove('dark');
            updateThemeIcon(false);
        }

        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('theme')) {
                if (e.matches) {
                    document.documentElement.classList.add('dark');
                    updateThemeIcon(true);
                } else {
                    document.documentElement.classList.remove('dark');
                    updateThemeIcon(false);
                }
            }
        });
    }

    function toggleTheme() {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        updateThemeIcon(isDark);
    }

    function updateThemeIcon(isDark) {
        if (isDark) {
            themeIconLight.classList.remove('hidden');
            themeIconDark.classList.add('hidden');
        } else {
            themeIconLight.classList.add('hidden');
            themeIconDark.classList.remove('hidden');
        }
    }

    // ===== Load Language Data =====
    async function loadLanguageData() {
        const response = await fetch('languages.json');
        if (!response.ok) throw new Error('Failed to load language data');
        languageData = await response.json();
    }

    // ===== Populate Language Dropdown =====
    function populateLanguageDropdown() {
        const languages = Object.keys(languageData.translations);
        languages.forEach(lang => {
            const option = document.createElement('option');
            option.value = lang;
            option.textContent = lang;
            languageSelect.appendChild(option);
        });
    }

    // ===== Setup Event Listeners =====
    function setupEventListeners() {
        // Theme toggle
        themeToggle.addEventListener('click', toggleTheme);

        // Language selection - save user's manual choice
        languageSelect.addEventListener('change', (e) => {
            selectedLanguage = e.target.value;
            localStorage.setItem('selectedLanguage', selectedLanguage);
            renderCards();
        });

        // Search input
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            renderCards();
        });

        // Category buttons
        categoriesNav.addEventListener('click', (e) => {
            const btn = e.target.closest('.category-btn');
            if (!btn) return;

            // Update active state
            categoriesNav.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            selectedCategory = btn.dataset.category;
            renderCards();
        });

        // Close show mode
        closeShowMode.addEventListener('click', hideShowMode);
        showModeOverlay.addEventListener('click', (e) => {
            if (e.target === showModeOverlay) hideShowMode();
        });

        // Keyboard escape to close show mode
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') hideShowMode();
        });
    }

    // ===== Render Cards =====
    function renderCards() {
        // Clear container
        cardsContainer.innerHTML = '';

        if (!selectedLanguage) {
            const empty = document.createElement('div');
            empty.className = 'empty-state text-center py-12';
            empty.innerHTML = '<p>Select a language to get started</p>';
            cardsContainer.appendChild(empty);
            return;
        }

        const translations = languageData.translations[selectedLanguage];
        let phrases = languageData.master_library;

        // Filter by category
        if (selectedCategory !== 'all') {
            phrases = phrases.filter(p => p.category === selectedCategory);
        }

        // Filter by search
        if (searchQuery) {
            phrases = phrases.filter(p => {
                const trans = translations[p.id];
                return (
                    p.english.toLowerCase().includes(searchQuery) ||
                    trans.local.toLowerCase().includes(searchQuery) ||
                    trans.phonetic.toLowerCase().includes(searchQuery)
                );
            });
        }

        if (phrases.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'empty-state text-center py-12';
            noResults.innerHTML = '<p>No phrases found</p>';
            cardsContainer.appendChild(noResults);
            return;
        }

        // Create cards
        phrases.forEach(phrase => {
            const trans = translations[phrase.id];
            const card = createCard(phrase, trans);
            cardsContainer.appendChild(card);
        });
    }

    // ===== Create Card Element =====
    function createCard(phrase, translation) {
        const card = document.createElement('article');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-category">${phrase.category}</div>
            <div class="card-english">${phrase.english}</div>
            <div class="card-local">${translation.local}</div>
            <div class="card-phonetic">${translation.phonetic}</div>
            <div class="card-actions">
                <button class="btn btn-outline speak-btn" aria-label="Speak ${translation.local}">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    </svg>
                    Speak
                </button>
                <button class="btn btn-solid show-btn" aria-label="Show ${translation.local} in large text">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    </svg>
                    Show
                </button>
            </div>
        `;

        // Speak button
        card.querySelector('.speak-btn').addEventListener('click', () => {
            speak(translation.local, selectedLanguage);
        });

        // Show button
        card.querySelector('.show-btn').addEventListener('click', () => {
            showShowMode(translation.local, translation.phonetic);
        });

        return card;
    }

    // ===== Text-to-Speech =====
    function speak(text, language) {
        if (!('speechSynthesis' in window)) {
            console.warn('Text-to-Speech not supported');
            return;
        }

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);

        // Map language names to BCP 47 codes
        const langCodes = {
            'French': 'fr-FR',
            'Japanese': 'ja-JP',
            'Spanish': 'es-ES',
            'German': 'de-DE',
            'Italian': 'it-IT',
            'Chinese': 'zh-CN',
            'Korean': 'ko-KR',
            'Portuguese': 'pt-BR'
        };

        utterance.lang = langCodes[language] || 'en-US';
        utterance.rate = 0.8; // Slightly slower for clarity

        window.speechSynthesis.speak(utterance);
    }

    // ===== Show Mode =====
    function showShowMode(text, phonetic) {
        showModeText.textContent = text;
        showModePhonetic.textContent = phonetic;
        showModeOverlay.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function hideShowMode() {
        showModeOverlay.classList.add('hidden');
        document.body.style.overflow = '';
    }

    // ===== Error Display =====
    function showError(message) {
        cardsContainer.innerHTML = `
            <div class="empty-state text-center py-12 text-red-500">
                <p>${message}</p>
            </div>
        `;
    }

    // ===== Service Worker Registration =====
    function registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js')
                .then(reg => console.log('Service Worker registered:', reg.scope))
                .catch(err => console.error('Service Worker registration failed:', err));
        }
    }

    // ===== Start App =====
    document.addEventListener('DOMContentLoaded', init);
})();
