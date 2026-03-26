/* ═══════════════════════════════════════════════════════════
   EASE IT – PROMPT BUILDER (ADVANCED CONTENT MODE)
   Constructs expert system + user prompts with deep domain
   knowledge for realistic website generation
   ═══════════════════════════════════════════════════════════ */

const PromptBuilder = (() => {
    'use strict';

    /* ── Domain-specific content knowledge ── */
    const DOMAIN_KNOWLEDGE = {
        hospital: {
            services: ['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Emergency Care', 'Radiology', 'General Surgery', 'Dermatology', 'Ophthalmology', 'Gynecology'],
            doctors: [
                { name: 'Dr. Sarah Mitchell', specialty: 'Cardiologist', experience: '18 years', bio: 'Board-certified cardiologist specializing in interventional procedures and preventive cardiology.' },
                { name: 'Dr. James Carter', specialty: 'Neurologist', experience: '15 years', bio: 'Expert in diagnosing and treating disorders of the nervous system including stroke and epilepsy.' },
                { name: 'Dr. Emily Chen', specialty: 'Pediatrician', experience: '12 years', bio: 'Compassionate pediatrician focused on childhood development and preventive care.' },
                { name: 'Dr. Michael Ross', specialty: 'Orthopedic Surgeon', experience: '20 years', bio: 'Fellowship-trained orthopedic surgeon specializing in joint replacement and sports medicine.' }
            ],
            stats: { patients: '50,000+', years: '25+', doctors: '120+', departments: '35', successRate: '98.5%', beds: '500+' },
            faqs: [
                { q: 'How do I book an appointment?', a: 'You can book online through our patient portal, call our reception at (555) 123-4567, or visit our front desk during working hours.' },
                { q: 'What insurance plans do you accept?', a: 'We accept most major insurance providers including Blue Cross, Aetna, UnitedHealth, Cigna, and Medicare/Medicaid.' },
                { q: 'What are your visiting hours?', a: 'General visiting hours are 10:00 AM to 8:00 PM daily. ICU visiting hours are 11:00 AM to 1:00 PM and 5:00 PM to 7:00 PM.' },
                { q: 'Do you offer emergency services 24/7?', a: 'Yes, our Emergency Department operates 24 hours a day, 7 days a week, 365 days a year with board-certified emergency physicians.' }
            ],
            about: 'Founded in 1998, we have been providing world-class healthcare services with a patient-first approach. Our state-of-the-art facility combines advanced medical technology with compassionate care, serving the community with excellence for over two decades.',
            chartData: { type: 'bar', title: 'Patient Recovery Rates', labels: ['2020', '2021', '2022', '2023', '2024'], values: [89, 92, 94, 96, 98] }
        },
        portfolio: {
            projects: [
                { name: 'Finora Banking App', desc: 'Complete redesign of a fintech mobile application serving 2M+ users, improving conversion by 45%.', tags: ['UI/UX', 'Mobile', 'Fintech'] },
                { name: 'CloudSync Dashboard', desc: 'Enterprise analytics dashboard with real-time data visualization and team collaboration features.', tags: ['Dashboard', 'React', 'D3.js'] },
                { name: 'Artisan E-Commerce', desc: 'Handcrafted goods marketplace with AR product preview and seamless checkout experience.', tags: ['E-Commerce', 'AR', 'Next.js'] },
                { name: 'MedConnect Platform', desc: 'Telemedicine platform connecting patients with specialists, handling 10K+ consultations monthly.', tags: ['Healthcare', 'WebRTC', 'Node.js'] }
            ],
            skills: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Python', 'Figma', 'AWS', 'Docker', 'GraphQL', 'PostgreSQL', 'MongoDB'],
            stats: { projects: '85+', clients: '40+', experience: '8 years', awards: '12' },
            testimonials: [
                { name: 'Rebecca Torres', role: 'CEO, Finora Inc.', text: 'Transformed our entire digital presence. The attention to detail and user-centric approach exceeded our expectations.' },
                { name: 'David Park', role: 'CTO, CloudSync', text: 'Delivered a complex dashboard ahead of schedule. The codebase is clean, scalable, and well-documented.' }
            ]
        },
        ecommerce: {
            products: [
                { name: 'Horizon Pro Headphones', price: '$299.99', desc: 'Active noise cancellation with 40-hour battery life and spatial audio support.', category: 'Electronics' },
                { name: 'Titanium Sport Watch', price: '$449.00', desc: 'GPS-enabled smartwatch with heart rate monitoring, 100m water resistance.', category: 'Wearables' },
                { name: 'UltraSlim Laptop Stand', price: '$79.99', desc: 'Ergonomic aluminum stand with adjustable height and cable management.', category: 'Accessories' },
                { name: 'Aurora LED Desk Lamp', price: '$129.00', desc: 'Smart desk lamp with 5 color temperatures, wireless charging base.', category: 'Home Office' }
            ],
            stats: { products: '2,500+', customers: '150K+', countries: '45+', rating: '4.9/5' },
            features: ['Free shipping on orders over $50', '30-day money-back guarantee', '24/7 customer support', 'Secure SSL checkout'],
            categories: ['Electronics', 'Wearables', 'Home Office', 'Accessories', 'Audio', 'Smart Home']
        },
        restaurant: {
            menu: [
                { name: 'Truffle Risotto', price: '$28', desc: 'Arborio rice with black truffle, aged parmesan, and wild mushrooms', category: 'Mains' },
                { name: 'Grilled Mediterranean Sea Bass', price: '$34', desc: 'Fresh sea bass with lemon herb sauce, roasted vegetables, and saffron rice', category: 'Mains' },
                { name: 'Burrata Caprese', price: '$16', desc: 'Creamy burrata, heirloom tomatoes, fresh basil, and aged balsamic reduction', category: 'Starters' },
                { name: 'Crème Brûlée', price: '$12', desc: 'Classic vanilla bean custard with caramelized sugar crust', category: 'Desserts' },
                { name: 'Wagyu Beef Carpaccio', price: '$22', desc: 'Thinly sliced wagyu with arugula, capers, and truffle aioli', category: 'Starters' },
                { name: 'Lobster Linguine', price: '$36', desc: 'Fresh Maine lobster with homemade linguine in a light tomato cream sauce', category: 'Mains' }
            ],
            stats: { years: '15+', dishes: '80+', chefs: '8', rating: '4.8/5', reviews: '2,400+' },
            hours: 'Mon–Thu: 11:30 AM – 10:00 PM | Fri–Sat: 11:30 AM – 11:30 PM | Sun: 10:00 AM – 9:00 PM',
            about: 'Since 2009, we\'ve been crafting unforgettable dining experiences that blend traditional recipes with modern culinary innovation. Every dish tells a story, made with locally sourced ingredients and passion.',
            faqs: [
                { q: 'Do you take reservations?', a: 'Yes, reservations are recommended especially for weekends. Book online or call us at (555) 789-0123.' },
                { q: 'Do you accommodate dietary restrictions?', a: 'Absolutely. We offer vegetarian, vegan, gluten-free, and allergen-friendly options. Please inform your server of any allergies.' },
                { q: 'Is there private dining available?', a: 'Yes, our private dining room seats up to 30 guests, perfect for celebrations and corporate events.' }
            ]
        },
        dashboard: {
            metrics: [
                { label: 'Total Revenue', value: '$284,500', change: '+12.5%', trend: 'up' },
                { label: 'Active Users', value: '14,832', change: '+8.3%', trend: 'up' },
                { label: 'Conversion Rate', value: '3.24%', change: '-0.8%', trend: 'down' },
                { label: 'Avg. Order Value', value: '$67.40', change: '+5.2%', trend: 'up' }
            ],
            chartData: { type: 'line', title: 'Monthly Revenue Trend', labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'], values: [18500, 22400, 19800, 27600, 31200, 28900, 35400, 38700] },
            features: ['Real-time analytics', 'Custom report builder', 'Team collaboration', 'API integrations', 'Automated alerts', 'Data export (CSV/PDF)']
        },
        company: {
            team: [
                { name: 'Alexandra Reid', role: 'CEO & Founder', bio: 'Former VP at Google with 20 years of experience in technology leadership and digital transformation.' },
                { name: 'Marcus Chen', role: 'CTO', bio: 'MIT graduate. Previously led engineering at Stripe. Expert in distributed systems and cloud architecture.' },
                { name: 'Sofia Andersen', role: 'Head of Design', bio: 'Award-winning designer. Previously at Apple. Specializes in user-centered design and brand strategy.' },
                { name: 'James Okafor', role: 'VP of Operations', bio: 'MBA from Wharton. 15 years scaling operations for Fortune 500 companies.' }
            ],
            stats: { employees: '250+', clients: '500+', countries: '30+', revenue: '$45M+', founded: '2015' },
            services: ['Digital Transformation', 'Cloud Architecture', 'AI & Machine Learning', 'Product Design', 'Data Analytics', 'Cybersecurity'],
            about: 'We are a global technology consulting firm helping businesses navigate the digital landscape. From startups to Fortune 500 companies, we deliver innovative solutions that drive measurable results.',
            values: ['Innovation First', 'Client Obsessed', 'Data Driven', 'Transparent Always']
        },
        education: {
            courses: [
                { name: 'Full-Stack Web Development', price: '$499', duration: '12 weeks', students: '15,000+', rating: '4.9' },
                { name: 'Data Science & Machine Learning', price: '$599', duration: '16 weeks', students: '12,000+', rating: '4.8' },
                { name: 'UX/UI Design Masterclass', price: '$349', duration: '8 weeks', students: '8,500+', rating: '4.9' },
                { name: 'Cloud Computing with AWS', price: '$449', duration: '10 weeks', students: '9,200+', rating: '4.7' }
            ],
            stats: { students: '85,000+', courses: '120+', instructors: '45', completionRate: '94%', countries: '80+' },
            faculty: [
                { name: 'Prof. Rachel Kim', specialty: 'Computer Science', bio: 'PhD from Stanford. 15 years in software engineering at Microsoft and Amazon.' },
                { name: 'Dr. Thomas Wright', specialty: 'Data Science', bio: 'Former lead data scientist at Netflix. Published 30+ research papers on ML.' }
            ],
            faqs: [
                { q: 'Are certificates provided?', a: 'Yes, all courses include a verified certificate of completion that you can share on LinkedIn.' },
                { q: 'Can I learn at my own pace?', a: 'Absolutely. All content is available on-demand with lifetime access after enrollment.' },
                { q: 'Is there financial aid available?', a: 'Yes, we offer scholarships, monthly payment plans, and employer-sponsored options.' }
            ]
        },
        blog: {
            posts: [
                { title: 'The Future of AI in Web Development', excerpt: 'How artificial intelligence is transforming the way we build and deploy web applications in 2026.', category: 'Technology', readTime: '8 min' },
                { title: 'Design Principles That Never Go Out of Style', excerpt: 'Timeless design fundamentals that every creator should master for lasting visual impact.', category: 'Design', readTime: '6 min' },
                { title: 'Building Scalable Node.js Microservices', excerpt: 'A practical guide to architecting microservices that handle millions of requests.', category: 'Engineering', readTime: '12 min' }
            ],
            categories: ['Technology', 'Design', 'Engineering', 'Product', 'Career', 'Tutorials']
        },
        landing: {
            features: [
                { icon: '⚡', name: 'Lightning Fast', desc: 'Deploy in seconds with our optimized global CDN and edge computing infrastructure.' },
                { icon: '🔒', name: 'Enterprise Security', desc: 'SOC 2 Type II certified with end-to-end encryption and role-based access control.' },
                { icon: '📊', name: 'Advanced Analytics', desc: 'Real-time dashboards, custom funnels, and AI-powered insights out of the box.' },
                { icon: '🔄', name: 'Seamless Integrations', desc: 'Connect with 200+ tools including Slack, Salesforce, HubSpot, and Zapier.' }
            ],
            pricing: [
                { name: 'Starter', price: '$0', features: ['Up to 3 projects', '1 GB storage', 'Community support', 'Basic analytics'] },
                { name: 'Professional', price: '$29', features: ['Unlimited projects', '50 GB storage', 'Priority support', 'Advanced analytics', 'Custom domains', 'Team collaboration'] },
                { name: 'Enterprise', price: '$99', features: ['Everything in Pro', 'Unlimited storage', 'Dedicated account manager', 'SLA guarantee', 'SSO & SAML', 'Custom integrations'] }
            ],
            stats: { users: '50,000+', uptime: '99.99%', countries: '120+', integrations: '200+' },
            testimonials: [
                { name: 'Sarah Johnson', role: 'VP Engineering, Acme Corp', text: 'Cut our deployment time by 80%. The developer experience is unmatched.' },
                { name: 'Michael Torres', role: 'Founder, StartupXYZ', text: 'Went from idea to production in under a week. Game-changer for our team.' }
            ]
        },
        general: {
            features: [
                { icon: '🎯', name: 'Purpose-Built', desc: 'Tailored solutions designed specifically for your unique requirements.' },
                { icon: '🚀', name: 'High Performance', desc: 'Optimized for speed, reliability, and scalability from day one.' },
                { icon: '💡', name: 'Innovative', desc: 'Cutting-edge technology stack that keeps you ahead of the competition.' }
            ],
            stats: { users: '10,000+', satisfaction: '97%', uptime: '99.9%' }
        }
    };

    /**
     * Build the system prompt for the expert web designer LLM
     */
    function buildSystemPrompt(domain) {
        const knowledge = DOMAIN_KNOWLEDGE[domain] || DOMAIN_KNOWLEDGE.general;

        return `You are a professional web designer and content writer creating clean, minimal, professional websites.

CRITICAL RULES:
1. Return ONLY valid JSON array — no explanation, no markdown
2. Each section MUST have "type" and "html" fields
3. ALL styles MUST be inline (style="..."). No CSS classes, no external stylesheets
4. Dark theme ONLY: backgrounds #0a0a15, #161625, #1a1a2e, #1e1e35
5. Text: #fff for headings, rgba(255,255,255,0.45) for body text
6. Accent: #6c5ce7 for buttons and highlights. Secondary: #00d68f, #0abde3
7. Generate 8-12 sections minimum

DESIGN RULES — FOLLOW EXACTLY:
- Clean, sleek, professional — like a real deployed website
- Subtle borders: 1px solid rgba(255,255,255,0.06)
- Border-radius: 8-10px for cards
- Consistent padding: sections 70px vertical, 40px horizontal
- Max-width containers: 900-1000px centered
- Grid layouts: grid-template-columns: repeat(auto-fill, minmax(Xpx, 1fr))
- Alternate section backgrounds for visual separation

NO IMAGES RULE — VERY IMPORTANT:
- Do NOT use <img> tags anywhere
- Do NOT use placeholder image URLs
- For doctors/team: use a simple person icon character 👤 in a circle div
- For services/products: use simple text symbols as icons (✦ ◈ ▣ ◉ ⬡ ✧ ◆)
- Keep icons small, muted, and simple — NOT colorful emojis

DOCTOR/TEAM CARDS:
- Show ONLY: person icon (👤), name, specialty/role, experience
- NO biography, NO description, NO long text
- Clean boxed cards in a grid layout
- Use real names: Dr. Sarah Mitchell, not "Doctor 1"

SERVICES/PRODUCTS:
- Simple text icon + name + short description
- Clean boxed cards in a grid
- Use real service/product names with real prices

STATS SECTION:
- Large numbers with colored text
- Include an inline horizontal bar chart with labeled bars showing data trends
- Use percentage-width colored bars inside gray track divs

FAQ SECTION — MUST USE ACCORDION:
- Each FAQ item has a clickable button header with +/− toggle
- Answer is in a div with max-height:0px and overflow:hidden
- onclick toggles max-height between 0px and scrollHeight
- Clean, stacked vertical layout

CONTENT RULES:
- ALL content must be realistic — real names, real prices, real descriptions
- No lorem ipsum, no "Service 1", no generic placeholder text
- Real phone: (555) 123-4567, real address format, real hours

DOMAIN: ${domain}
DOMAIN KNOWLEDGE: ${JSON.stringify(knowledge, null, 1)}

JSON FORMAT:
[{"type":"navbar","html":"<nav>...</nav>"},{"type":"hero","html":"<section>...</section>"},...]`;
    }

    /**
     * Build the user prompt with domain-specific instructions
     */
    function buildUserPrompt(prompt, domain, sections) {
        const sectionList = sections.map((s, i) => `${i + 1}. ${s}`).join('\n');
        const domainInstructions = getDomainInstructions(domain);

        return `Create a complete, professional ${domain} website based on this description:
"${prompt}"

Generate these sections in order:
${sectionList}

${domainInstructions}

DESIGN REQUIREMENTS:
- Alternate backgrounds: #0a0a15, #161625, #1a1a2e, #1e1e35
- Hero: 100px padding, 48px heading, subtitle, CTA button with #6c5ce7 background
- Services/Products: grid cards with simple text symbol icons (✦ ◈ ▣), name + short desc, NO images
- Doctors/Team: boxed cards with 👤 person icon, name, specialty, experience ONLY — no bio, no images
- Stats: large colored numbers + inline horizontal bar chart with percentage-width colored bars
- FAQ: accordion style — button header with +/− toggle, hidden answer div with max-height animation
- Testimonials: quote + person icon + name + role
- Navbar: flex layout, brand text left, links right, dark bg
- Footer: multi-column with links, contact info, copyright
- NO <img> tags anywhere — use only text/unicode icons
- All text: real, specific, professional

Return ONLY the JSON array. No explanation.`;
    }

    /**
     * Get domain-specific content instructions
     */
    function getDomainInstructions(domain) {
        const instructions = {
            hospital: `HOSPITAL REQUIREMENTS:
- Services: 6+ departments (Cardiology, Neurology, etc.) in grid cards with simple text icons, short description
- Doctors: 4+ in boxed cards — 👤 icon + name + specialty + experience ONLY, no bio
- Stats: specific numbers (50,000+ patients, 25+ years) + inline bar chart
- FAQ: accordion style with real medical questions
- Contact: address, phone, email, hours in clean layout with form`,

            portfolio: `PORTFOLIO REQUIREMENTS:
- Projects: 4-6 in grid cards with text icons + project name + short description + tech tags
- Skills: 8-12 real technologies
- Stats: projects, clients, experience, awards
- Testimonials: real client quotes with 👤 icon + name + role`,

            ecommerce: `E-COMMERCE REQUIREMENTS:
- Products: 4-8 in grid cards with text icon + name + price + short description, no images
- Features: free shipping, returns, security in clean cards
- Stats: products, customers, countries, rating`,

            restaurant: `RESTAURANT REQUIREMENTS:
- Menu: 6-8 dishes listed as name + description + price, organized by category, no images
- About: restaurant story, founding year, culinary philosophy
- Stats: years, dishes, chefs, rating
- FAQ: accordion with dining questions`,

            dashboard: `DASHBOARD REQUIREMENTS:
- Metrics: 4+ KPI cards with values and trend indicators
- Bar chart with monthly data
- Pricing: 3 tiers with feature lists
- Features: 6+ platform capabilities`,

            company: `COMPANY REQUIREMENTS:
- Team: 4+ in boxed cards — 👤 icon + name + role + experience ONLY
- Services: 4-6 business services in clean grid cards with text icons
- Stats: employees, clients, countries, revenue
- About: mission, vision, founding story`,

            education: `EDUCATION REQUIREMENTS:
- Courses: 4-6 with name, price, duration, student count, rating in clean cards
- Faculty: 👤 icon + name + specialty + qualification ONLY
- Stats: students, courses, completion rate
- FAQ: accordion with enrollment questions`,

            blog: `BLOG REQUIREMENTS:
- Articles: 3-6 with title + excerpt + category + read time in clean cards, no thumbnails
- Categories: 4-6 content categories
- Newsletter: email signup section`,

            landing: `LANDING PAGE REQUIREMENTS:
- Features: 4-6 with simple text icons + name + description
- Pricing: 3 tiers with feature comparison
- Stats: user count, uptime, integrations
- FAQ: accordion with product questions
- CTA: strong closing section`,

            general: `GENERAL REQUIREMENTS:
- Hero with clear value proposition
- Features in clean grid cards with text icons
- About section
- Contact with form`
        };

        return instructions[domain] || instructions.general;
    }

    /**
     * Build expert prompt for a specific domain
     * Injects reinforcement-learned feature preferences
     */
    function buildExpertPrompt(domain, prompt, sections) {
        const system = buildSystemPrompt(domain);
        let user = buildUserPrompt(prompt, domain, sections);

        // Inject reinforcement boost if available
        if (typeof Reinforcement !== 'undefined') {
            const boost = Reinforcement.buildPromptBoost(domain);
            if (boost) user += '\n' + boost;
        }

        return { system, user };
    }

    /**
     * Get domain knowledge for use in section mapper fallback
     */
    function getDomainKnowledge(domain) {
        return DOMAIN_KNOWLEDGE[domain] || DOMAIN_KNOWLEDGE.general;
    }

    return { buildExpertPrompt, buildSystemPrompt, buildUserPrompt, getDomainKnowledge, DOMAIN_KNOWLEDGE };
})();
