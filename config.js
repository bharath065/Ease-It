/* ═══════════════════════════════════════════════════════════
   EASE IT – AI CONFIGURATION
   OpenRouter API key management and model settings
   ═══════════════════════════════════════════════════════════ */

const AIConfig = (() => {
    'use strict';

    const STORAGE_KEY = 'openrouter_key';
    const API_URL = 'https://openrouter.ai/api/v1/chat/completions';
    const MODEL = 'openai/gpt-3.5-turbo';
    const MAX_TOKENS = 4096;
    const TEMPERATURE = 0.7;

    function getApiKey() {
        return localStorage.getItem(STORAGE_KEY) || '';
    }

    function setApiKey(key) {
        if (key && key.trim()) {
            localStorage.setItem(STORAGE_KEY, key.trim());
            return true;
        }
        localStorage.removeItem(STORAGE_KEY);
        return false;
    }

    function hasApiKey() {
        return !!getApiKey();
    }

    return {
        getApiKey,
        setApiKey,
        hasApiKey,
        API_URL,
        MODEL,
        MAX_TOKENS,
        TEMPERATURE
    };
})();
