/* ═══════════════════════════════════════════════════════════
   EASE IT – REINFORCEMENT-BASED ACTIVE FEATURE LEARNING
   Tracks user actions, stores per-domain feature memory,
   handles feedback, and boosts future prompts
   ═══════════════════════════════════════════════════════════ */

const Reinforcement = (() => {
    'use strict';

    const STORAGE_KEY = 'easeit_feature_memory';
    const FEEDBACK_KEY = 'easeit_feedback_log';

    /* ── Feature Memory ──
       Stores learned feature scores per domain.
       Higher score = user prefers this section type.
       { hospital: { services: 5, doctors: 8, stats: 6, ... }, ... }
    */
    let featureMemory = {};
    let feedbackLog = [];
    let currentDomain = 'general';
    let lastGeneratedSections = [];

    /* ── Load from localStorage ── */
    function load() {
        try {
            const mem = localStorage.getItem(STORAGE_KEY);
            if (mem) featureMemory = JSON.parse(mem);
            const fb = localStorage.getItem(FEEDBACK_KEY);
            if (fb) feedbackLog = JSON.parse(fb);
        } catch (e) {
            console.warn('[Reinforcement] Failed to load memory:', e);
        }
    }

    /* ── Save to localStorage ── */
    function save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(featureMemory));
            localStorage.setItem(FEEDBACK_KEY, JSON.stringify(feedbackLog));
        } catch (e) {
            console.warn('[Reinforcement] Failed to save memory:', e);
        }
    }

    /* ── Ensure domain entry exists ── */
    function ensureDomain(domain) {
        if (!featureMemory[domain]) {
            featureMemory[domain] = {};
        }
    }

    /* ── Get feature score ── */
    function getScore(domain, feature) {
        ensureDomain(domain);
        return featureMemory[domain][feature] || 0;
    }

    /* ── Set current domain context ── */
    function setDomain(domain) {
        currentDomain = domain || 'general';
    }

    function getDomain() {
        return currentDomain;
    }

    /* ── Record what sections were generated ── */
    function recordGeneration(domain, sections) {
        currentDomain = domain || 'general';
        lastGeneratedSections = sections || [];
        ensureDomain(currentDomain);
    }

    /* ── Track user adding a component ── */
    function trackAdd(componentType) {
        const feature = normalizeFeature(componentType);
        if (!feature) return;
        ensureDomain(currentDomain);
        featureMemory[currentDomain][feature] = (featureMemory[currentDomain][feature] || 0) + 1;
        save();
        console.log(`[Reinforcement] +1 ${feature} for ${currentDomain} (score: ${featureMemory[currentDomain][feature]})`);
    }

    /* ── Track user removing a component ── */
    function trackRemove(componentType) {
        const feature = normalizeFeature(componentType);
        if (!feature) return;
        ensureDomain(currentDomain);
        featureMemory[currentDomain][feature] = Math.max(0, (featureMemory[currentDomain][feature] || 0) - 1);
        save();
        console.log(`[Reinforcement] -1 ${feature} for ${currentDomain} (score: ${featureMemory[currentDomain][feature]})`);
    }

    /* ── Track user editing a component ── */
    function trackEdit(componentType) {
        const feature = normalizeFeature(componentType);
        if (!feature) return;
        ensureDomain(currentDomain);
        // Editing means user values this section — small boost
        featureMemory[currentDomain][feature] = (featureMemory[currentDomain][feature] || 0) + 0.5;
        save();
    }

    /* ── Handle thumbs up/down feedback ── */
    function handleFeedback(isPositive) {
        ensureDomain(currentDomain);

        // Adjust scores for all generated sections
        const delta = isPositive ? 2 : -1;
        lastGeneratedSections.forEach(sectionType => {
            const feature = normalizeFeature(sectionType);
            if (feature) {
                featureMemory[currentDomain][feature] = Math.max(0, (featureMemory[currentDomain][feature] || 0) + delta);
            }
        });

        // Log feedback
        feedbackLog.push({
            domain: currentDomain,
            positive: isPositive,
            sections: [...lastGeneratedSections],
            timestamp: Date.now()
        });

        // Keep only last 50 feedback entries
        if (feedbackLog.length > 50) feedbackLog = feedbackLog.slice(-50);

        save();
        console.log(`[Reinforcement] Feedback ${isPositive ? '👍' : '👎'} for ${currentDomain}`);
    }

    /* ── Get boosted features for a domain ──
       Returns top features sorted by score
    */
    function getBoostedFeatures(domain) {
        ensureDomain(domain);
        const mem = featureMemory[domain];
        const features = Object.entries(mem)
            .filter(([, score]) => score > 0)
            .sort((a, b) => b[1] - a[1])
            .map(([feature, score]) => ({ feature, score: Math.round(score) }));
        return features;
    }

    /* ── Build prompt boost text ──
       Generates text to inject into LLM prompt based on learned preferences
    */
    function buildPromptBoost(domain) {
        const features = getBoostedFeatures(domain);
        if (features.length === 0) return '';

        const topFeatures = features.slice(0, 8);
        const lines = topFeatures.map(f => `- ${f.feature} (priority: ${f.score})`);

        return `\nUSER PREFERENCE DATA (learned from previous interactions):
The user has shown strong preference for these section types in ${domain} websites:
${lines.join('\n')}

Please prioritize including these sections and make them especially detailed and well-designed.`;
    }

    /* ── Get memory summary for UI display ── */
    function getMemorySummary() {
        const domains = Object.keys(featureMemory);
        if (domains.length === 0) return null;

        const summary = {};
        domains.forEach(domain => {
            const features = getBoostedFeatures(domain);
            if (features.length > 0) {
                summary[domain] = features.slice(0, 5);
            }
        });
        return Object.keys(summary).length > 0 ? summary : null;
    }

    /* ── Get feedback stats ── */
    function getFeedbackStats() {
        const positive = feedbackLog.filter(f => f.positive).length;
        const negative = feedbackLog.filter(f => !f.positive).length;
        return { positive, negative, total: feedbackLog.length };
    }

    /* ── Clear all memory ── */
    function clearMemory() {
        featureMemory = {};
        feedbackLog = [];
        save();
        console.log('[Reinforcement] Memory cleared');
    }

    /* ── Normalize component type to feature name ── */
    function normalizeFeature(type) {
        if (!type) return null;
        const t = type.toLowerCase().replace(/[^a-z0-9-]/g, '');
        const map = {
            navbar: 'navbar', nav: 'navbar', header: 'navbar',
            hero: 'hero', banner: 'hero',
            about: 'about', 'about-us': 'about',
            services: 'services', features: 'services',
            team: 'team', doctors: 'team', faculty: 'team',
            stats: 'stats', statistics: 'stats', counter: 'stats',
            testimonials: 'testimonials', reviews: 'testimonials',
            faq: 'faq', accordion: 'faq',
            contact: 'contact', form: 'contact',
            footer: 'footer',
            pricing: 'pricing',
            gallery: 'gallery', portfolio: 'gallery', 'portfolio-grid': 'gallery',
            menu: 'menu',
            products: 'products',
            courses: 'courses',
            cta: 'cta',
            chart: 'chart',
            'blog-posts': 'blog',
            section: 'section'
        };
        return map[t] || t;
    }

    // Auto-load on script init
    load();

    return {
        setDomain,
        getDomain,
        recordGeneration,
        trackAdd,
        trackRemove,
        trackEdit,
        handleFeedback,
        getBoostedFeatures,
        buildPromptBoost,
        getMemorySummary,
        getFeedbackStats,
        clearMemory,
        load,
        save
    };
})();
