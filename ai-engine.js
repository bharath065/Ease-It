/* ═══════════════════════════════════════════════════════════
   EASE IT – AI ENGINE (ADVANCED CONTENT MODE)
   Main orchestrator with reinforcement-based feature learning
   ═══════════════════════════════════════════════════════════ */

const AIEngine = (() => {
    'use strict';

    const SECTION_PLANS = {
        hospital:   ['navbar','hero','services','doctors','about','stats','testimonials','faq','contact','footer'],
        portfolio:  ['navbar','hero','about','portfolio-grid','services','stats','testimonials','contact','footer'],
        dashboard:  ['navbar','hero','stats','features','pricing','testimonials','faq','cta','footer'],
        ecommerce:  ['navbar','hero','products','features','stats','testimonials','cta','faq','footer'],
        blog:       ['navbar','hero','blog-posts','about','cta','footer'],
        landing:    ['navbar','hero','features','stats','pricing','testimonials','faq','cta','footer'],
        company:    ['navbar','hero','about','services','team','stats','testimonials','cta','contact','footer'],
        education:  ['navbar','hero','courses','features','team','stats','testimonials','pricing','faq','footer'],
        restaurant: ['navbar','hero','menu','about','gallery','testimonials','stats','contact','footer'],
        general:    ['navbar','hero','features','about','services','stats','testimonials','cta','contact','footer']
    };

    /**
     * Plan website structure, boosted by reinforcement memory.
     * If user has learned preferences, inject high-scoring features
     * that aren't already in the base plan.
     */
    function planWebsiteStructure(prompt, domain) {
        let sections = [...(SECTION_PLANS[domain] || SECTION_PLANS.general)];

        // Boost with reinforcement-learned features
        if (typeof Reinforcement !== 'undefined') {
            const boosted = Reinforcement.getBoostedFeatures(domain);
            boosted.forEach(({ feature, score }) => {
                // Only add high-scoring features not already in plan
                if (score >= 3 && !sections.includes(feature) && feature !== 'section') {
                    // Insert before footer
                    const footerIdx = sections.lastIndexOf('footer');
                    if (footerIdx > 0) {
                        sections.splice(footerIdx, 0, feature);
                    } else {
                        sections.push(feature);
                    }
                }
            });
        }

        return sections;
    }

    async function generateWebsite(prompt, onStatus = () => {}) {
        onStatus('🔍 Detecting website domain...', 'thinking');
        const { domain, icon } = DomainDetector.detectDomain(prompt);
        const domainName = DomainDetector.getDomainName(domain);
        onStatus(`${icon} Detected: ${domainName}`, 'info');

        // Set reinforcement domain context
        if (typeof Reinforcement !== 'undefined') {
            Reinforcement.setDomain(domain);
        }

        onStatus('📐 Planning website structure...', 'thinking');
        const sections = planWebsiteStructure(prompt, domain);

        // Show boost info if reinforcement contributed
        if (typeof Reinforcement !== 'undefined') {
            const boosted = Reinforcement.getBoostedFeatures(domain);
            if (boosted.length > 0) {
                const topNames = boosted.slice(0, 3).map(f => f.feature).join(', ');
                onStatus(`🧠 Boosting learned features: ${topNames}`, 'info');
            }
        }

        onStatus(`📋 Planned ${sections.length} sections: ${sections.join(', ')}`, 'info');

        // buildExpertPrompt now auto-injects reinforcement boost
        onStatus('🧠 Building expert prompt with domain knowledge...', 'thinking');
        const { system, user } = PromptBuilder.buildExpertPrompt(domain, prompt, sections);

        onStatus('🤖 AI is designing your website with realistic content...', 'thinking');
        let llmResult;
        try {
            llmResult = await LLMClient.callLLM(system, user);
        } catch (err) {
            throw new Error(`LLM Error: ${err.message}`);
        }

        onStatus('🔧 Mapping sections to components...', 'thinking');
        const sectionData = Array.isArray(llmResult) ? llmResult : (llmResult.sections || [llmResult]);
        const components = SectionMapper.mapSectionsToComponents(sectionData);

        if (components.length === 0) {
            throw new Error('No components could be generated from the AI response.');
        }

        // Record what was generated for reinforcement tracking
        if (typeof Reinforcement !== 'undefined') {
            const sectionTypes = components.map(c => c.type || 'section');
            Reinforcement.recordGeneration(domain, sectionTypes);
        }

        onStatus(`✅ Generated ${components.length} realistic sections!`, 'success');
        return { components, domain, domainName, sections, icon };
    }

    return { generateWebsite, planWebsiteStructure, SECTION_PLANS };
})();
