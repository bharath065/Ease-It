/* ═══════════════════════════════════════════════════════════
   EASE IT – LLM CLIENT
   Calls OpenRouter API and parses JSON responses
   ═══════════════════════════════════════════════════════════ */

const LLMClient = (() => {
    'use strict';

    /**
     * Call the OpenRouter LLM API
     * @param {string} systemPrompt - System message
     * @param {string} userPrompt - User message
     * @returns {Promise<object>} Parsed JSON response
     */
    async function callLLM(systemPrompt, userPrompt) {
        const apiKey = AIConfig.getApiKey();
        if (!apiKey) {
            throw new Error('No OpenRouter API key set. Please add your key in AI settings.');
        }

        const response = await fetch(AIConfig.API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'HTTP-Referer': window.location.origin || 'http://localhost',
                'X-Title': 'EaseIt'
            },
            body: JSON.stringify({
                model: AIConfig.MODEL,
                max_tokens: AIConfig.MAX_TOKENS,
                temperature: AIConfig.TEMPERATURE,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ]
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const msg = errorData?.error?.message || `API error: ${response.status}`;
            throw new Error(msg);
        }

        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content;

        if (!content) {
            throw new Error('Empty response from LLM');
        }

        return parseJSONResponse(content);
    }

    /**
     * Extract and parse JSON from LLM response text.
     * Handles markdown code fences and raw JSON.
     */
    function parseJSONResponse(text) {
        // Try direct parse first
        try {
            return JSON.parse(text);
        } catch (_) { /* continue */ }

        // Try extracting from ```json ... ``` fences
        const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (fenceMatch) {
            try {
                return JSON.parse(fenceMatch[1].trim());
            } catch (_) { /* continue */ }
        }

        // Try finding first [ ... ] or { ... } block
        const bracketMatch = text.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
        if (bracketMatch) {
            try {
                return JSON.parse(bracketMatch[1]);
            } catch (_) { /* continue */ }
        }

        throw new Error('Could not parse JSON from LLM response');
    }

    return { callLLM, parseJSONResponse };
})();
