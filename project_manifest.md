This project manifest serves as the blueprint for **"LingoCue"** (working title). It focuses on speed, reliability in low-connectivity areas, and extreme ease of use for travelers.

---

# Project Manifest: LingoCue

## 1. Vision & Problem Statement
**Vision:** To provide travelers with an instant, "zero-latency" communication tool that works anywhere in the world, even without an internet connection.
**The Problem:** Travel translation apps are often too "heavy" (slow to load), require data/Wi-Fi, or provide complex grammar when the user only needs a single word or a visual cue to show a local person.
**The Solution:** A lightweight, PWA-enabled digital flashcard deck optimized for one-handed mobile use, featuring phonetics and a "Show Mode" for instant communication.

---

## 2. Core Features
*   **Offline-First (PWA):** Once the site is loaded once, the entire application (scripts, styles, and language data) is cached in the browser via Service Workers.
*   **Master English Library:** A standardized list of high-frequency words/phrases categorized for travel (Food, Emergency, Directions, etc.).
*   **Phonetic-First Design:** Every card prioritizes the phonetic spelling so the traveler can attempt to speak the word confidently.
*   **"Show Mode" (The Flip):** A dedicated button on each card that expands the local language text to full-screen and rotates/centers it, making it easy to point the phone at a local person.
*   **Web-Audio Integration:** Uses the browser’s native Text-to-Speech (TTS) engine to play pronunciations without downloading heavy audio files.
*   **Global Search:** A persistent search bar to find words across all categories instantly.

---

## 3. User Experience (UX) Flow
1.  **Entry:** User visits the URL. Site loads and silently installs the Service Worker.
2.  **Selection:** User selects their destination country/language from a top-level dropdown.
3.  **Navigation:**
    *   **Option A:** Tap a category icon (e.g., "Food") to see filtered cards.
    *   **Option B:** Type in the global search bar (e.g., "Toilet") to find the specific card.
4.  **Interaction:**
    *   **Read:** See the English, Local, and Phonetic text.
    *   **Listen:** Tap the "Speaker" icon to hear the native pronunciation.
    *   **Show:** Tap the "Flip/Enlarge" icon to display the word in giant text to a local person.

---

## 4. Technical Specifications
*   **Framework:** Vanilla JavaScript or Svelte (for the smallest possible bundle size).
*   **Styling:** Tailwind CSS (via a lightweight utility-first approach).
*   **Caching:** Service Worker (Cache Storage API) to store the `index.html`, `app.js`, and `languages.json`.
*   **Audio:** Web Speech API (`window.speechSynthesis`).
*   **Deployment:** Vercel, Netlify, or GitHub Pages (Static hosting).

---

## 5. Data Architecture
The app uses a single, hardcoded `languages.json` file. Each entry follows a "Master ID" format to ensure consistency across languages.

```json
{
  "master_library": [
    {
      "id": "f01",
      "category": "Food",
      "english": "Water"
    },
    {
      "id": "e01",
      "category": "Emergency",
      "english": "Hospital"
    }
  ],
  "translations": {
    "French": {
      "f01": { "local": "Eau", "phonetic": "Oh" },
      "e01": { "local": "Hôpital", "phonetic": "Oh-pee-tal" }
    },
    "Japanese": {
      "f01": { "local": "水", "phonetic": "Mee-zu" },
      "e01": { "local": "病院", "phonetic": "Byoh-een" }
    }
  }
}
```

---

## 6. Design Requirements
*   **Mobile-First:** Large hit areas for buttons (minimum 44x44px).
*   **High Contrast:** Legible in direct sunlight (essential for travelers).
*   **Minimalist UI:** No "About" pages, no "Logins." Just the tool.
*   **Zero-Motion:** Avoid heavy animations to ensure the site feels snappy on older devices.

---

## 7. Success Metrics
*   **Initial Load Size:** Under 150KB.
*   **Offline Functionality:** 100% of phrases accessible with Airplane Mode ON.
*   **Interaction Speed:** < 100ms from Category Tap to Phrase Display.

---

**Next Steps:**
*   Confirm the list of 5 initial categories.
*   Finalize the "Master List" of the first 30-50 English phrases.
*   Proceed to the HTML/CSS and Service Worker boilerplate.