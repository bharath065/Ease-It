/* ═══════════════════════════════════════════════════════════
   EASE IT – DOMAIN DETECTOR
   Detects website domain from user prompt
   ═══════════════════════════════════════════════════════════ */

const DomainDetector = (() => {
    'use strict';

    const DOMAINS = {
        hospital: {
            keywords: ['hospital', 'clinic', 'medical', 'healthcare', 'health care', 'doctor', 'patient', 'pharmacy', 'dental', 'dentist', 'therapy', 'wellness', 'nursing'],
            icon: '🏥'
        },
        portfolio: {
            keywords: ['portfolio', 'personal site', 'personal website', 'my website', 'developer site', 'designer site', 'freelancer', 'photographer', 'artist', 'creative'],
            icon: '🎨'
        },
        dashboard: {
            keywords: ['dashboard', 'admin', 'analytics', 'panel', 'crm', 'management system', 'stats', 'metrics', 'data'],
            icon: '📊'
        },
        ecommerce: {
            keywords: ['ecommerce', 'e-commerce', 'shop', 'store', 'product', 'buy', 'sell', 'cart', 'marketplace', 'retail', 'fashion', 'clothing'],
            icon: '🛒'
        },
        blog: {
            keywords: ['blog', 'article', 'news', 'journal', 'magazine', 'publication', 'editorial', 'content'],
            icon: '📝'
        },
        landing: {
            keywords: ['landing', 'launch', 'startup', 'saas', 'app landing', 'product launch', 'coming soon', 'waitlist'],
            icon: '🚀'
        },
        company: {
            keywords: ['company', 'corporate', 'business', 'agency', 'firm', 'enterprise', 'consulting', 'services', 'about us'],
            icon: '🏢'
        },
        education: {
            keywords: ['education', 'school', 'university', 'college', 'course', 'online learning', 'tutorial', 'academy', 'training', 'e-learning', 'lms'],
            icon: '🎓'
        },
        restaurant: {
            keywords: ['restaurant', 'food', 'cafe', 'coffee', 'bistro', 'dining', 'menu', 'bakery', 'pizza', 'sushi', 'bar', 'pub', 'catering'],
            icon: '🍽️'
        },
        general: {
            keywords: [],
            icon: '🌐'
        }
    };

    /**
     * Detect the domain of a website from a user prompt
     * @param {string} prompt
     * @returns {{ domain: string, confidence: number, icon: string }}
     */
    function detectDomain(prompt) {
        const lower = prompt.toLowerCase();
        let bestDomain = 'general';
        let bestScore = 0;

        for (const [domain, config] of Object.entries(DOMAINS)) {
            if (domain === 'general') continue;
            let score = 0;
            for (const kw of config.keywords) {
                if (lower.includes(kw)) {
                    // Longer keywords score higher (more specific match)
                    score += kw.split(' ').length;
                }
            }
            if (score > bestScore) {
                bestScore = score;
                bestDomain = domain;
            }
        }

        return {
            domain: bestDomain,
            confidence: bestScore > 0 ? Math.min(bestScore / 3, 1) : 0.3,
            icon: DOMAINS[bestDomain].icon
        };
    }

    /**
     * Get display name for a domain
     */
    function getDomainName(domain) {
        const names = {
            hospital: 'Hospital & Healthcare',
            portfolio: 'Portfolio & Personal',
            dashboard: 'Dashboard & Analytics',
            ecommerce: 'E-Commerce & Shop',
            blog: 'Blog & News',
            landing: 'Landing Page & SaaS',
            company: 'Company & Corporate',
            education: 'Education & Learning',
            restaurant: 'Restaurant & Food',
            general: 'General Website'
        };
        return names[domain] || 'General Website';
    }

    return { detectDomain, getDomainName, DOMAINS };
})();
