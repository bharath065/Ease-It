/* ═══════════════════════════════════════════════════════════
   EASE IT – TEMPLATE SYSTEM & PROMPT GENERATOR
   ═══════════════════════════════════════════════════════════ */

const Templates = (() => {

    /* ── Template Definitions ── */
    const library = {
        portfolio: {
            name: 'Portfolio',
            icon: '🎨',
            description: 'Personal portfolio with hero, about, work, and contact sections',
            color: '#6c5ce7',
            components: [
                { type: 'navbar', opts: { brand: 'John Doe', links: ['Home', 'About', 'Work', 'Contact'] } },
                { type: 'section', opts: { bg: 'linear-gradient(135deg, #0a0a15 0%, #1a1a2e 100%)', title: '', text: '' }, override: `
                    <section style="padding:100px 40px;background:linear-gradient(135deg, #0a0a15 0%, #1a1a2e 100%);text-align:center;">
                        <p style="font-size:14px;text-transform:uppercase;letter-spacing:3px;color:#6c5ce7;margin-bottom:16px;">Welcome to my portfolio</p>
                        <h1 style="font-size:56px;font-weight:800;letter-spacing:-2px;margin-bottom:20px;background:linear-gradient(135deg,#6c5ce7,#a855f7);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Hi, I'm John Doe</h1>
                        <p style="font-size:18px;max-width:600px;margin:0 auto 32px;opacity:0.7;line-height:1.7;">Full-stack developer passionate about creating beautiful, functional web experiences.</p>
                        <a href="#" style="display:inline-block;padding:16px 40px;background:linear-gradient(135deg,#6c5ce7,#a855f7);color:#fff;text-decoration:none;border-radius:12px;font-weight:600;font-size:16px;">View My Work</a>
                    </section>`
                },
                { type: 'section', opts: {}, override: `
                    <section style="padding:80px 40px;background:#161625;">
                        <h2 style="font-size:36px;font-weight:800;text-align:center;margin-bottom:16px;">About Me</h2>
                        <p style="font-size:16px;max-width:700px;margin:0 auto;text-align:center;opacity:0.7;line-height:1.8;">I'm a developer with 5+ years of experience building modern web applications. I specialize in React, Node.js, and cloud-native solutions. When I'm not coding, you'll find me exploring design trends and contributing to open-source.</p>
                    </section>`
                },
                { type: 'section', opts: {}, override: `
                    <section style="padding:80px 40px;background:#1a1a2e;">
                        <h2 style="font-size:36px;font-weight:800;text-align:center;margin-bottom:48px;">My Work</h2>
                        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:24px;max-width:1000px;margin:0 auto;">
                            <div style="background:#1e1e35;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.06);"><img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&q=80" style="width:100%;height:200px;object-fit:cover;"><div style="padding:20px;"><h3 style="font-weight:700;margin-bottom:8px;">Web Dashboard</h3><p style="font-size:13px;opacity:0.6;">Analytics dashboard with real-time data visualization</p></div></div>
                            <div style="background:#1e1e35;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.06);"><img src="https://images.unsplash.com/photo-1555421689-491a97ff2040?w=400&q=80" style="width:100%;height:200px;object-fit:cover;"><div style="padding:20px;"><h3 style="font-weight:700;margin-bottom:8px;">E-Commerce App</h3><p style="font-size:13px;opacity:0.6;">Modern shopping experience with AI recommendations</p></div></div>
                            <div style="background:#1e1e35;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.06);"><img src="https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&q=80" style="width:100%;height:200px;object-fit:cover;"><div style="padding:20px;"><h3 style="font-weight:700;margin-bottom:8px;">Mobile App</h3><p style="font-size:13px;opacity:0.6;">Cross-platform mobile application for fitness tracking</p></div></div>
                        </div>
                    </section>`
                },
                { type: 'form', opts: { title: 'Get In Touch' } },
                { type: 'footer', opts: { brand: 'John Doe' } }
            ]
        },

        ecommerce: {
            name: 'E-Commerce',
            icon: '🛒',
            description: 'Online store with product grid, featured items, and cart',
            color: '#00d68f',
            components: [
                { type: 'navbar', opts: { brand: 'ShopHub', links: ['Home', 'Products', 'Deals', 'Cart'] } },
                { type: 'section', opts: {}, override: `
                    <section style="padding:80px 40px;background:linear-gradient(135deg, #0a0a15, #1a1a2e);text-align:center;">
                        <p style="font-size:14px;text-transform:uppercase;letter-spacing:3px;color:#00d68f;margin-bottom:16px;">New Season Collection</p>
                        <h1 style="font-size:52px;font-weight:800;letter-spacing:-2px;margin-bottom:20px;">Discover Premium Products</h1>
                        <p style="font-size:18px;max-width:600px;margin:0 auto 32px;opacity:0.7;">Curated selection of the finest products, delivered to your doorstep.</p>
                        <a href="#" style="display:inline-block;padding:16px 40px;background:#00d68f;color:#000;text-decoration:none;border-radius:12px;font-weight:700;">Shop Now</a>
                    </section>`
                },
                { type: 'section', opts: {}, override: `
                    <section style="padding:60px 40px;background:#161625;">
                        <h2 style="font-size:32px;font-weight:800;text-align:center;margin-bottom:40px;">Featured Products</h2>
                        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:20px;max-width:1100px;margin:0 auto;">
                            <div style="background:#1e1e35;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.06);"><img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&q=80" style="width:100%;height:200px;object-fit:cover;"><div style="padding:16px;"><h4 style="font-weight:600;margin-bottom:4px;">Smart Watch</h4><p style="color:#00d68f;font-weight:700;">$299.00</p></div></div>
                            <div style="background:#1e1e35;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.06);"><img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&q=80" style="width:100%;height:200px;object-fit:cover;"><div style="padding:16px;"><h4 style="font-weight:600;margin-bottom:4px;">Headphones</h4><p style="color:#00d68f;font-weight:700;">$199.00</p></div></div>
                            <div style="background:#1e1e35;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.06);"><img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&q=80" style="width:100%;height:200px;object-fit:cover;"><div style="padding:16px;"><h4 style="font-weight:600;margin-bottom:4px;">Sneakers</h4><p style="color:#00d68f;font-weight:700;">$149.00</p></div></div>
                            <div style="background:#1e1e35;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.06);"><img src="https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=300&q=80" style="width:100%;height:200px;object-fit:cover;"><div style="padding:16px;"><h4 style="font-weight:600;margin-bottom:4px;">Camera</h4><p style="color:#00d68f;font-weight:700;">$599.00</p></div></div>
                        </div>
                    </section>`
                },
                { type: 'footer', opts: { brand: 'ShopHub', text: '© 2026 ShopHub. All rights reserved.' } }
            ]
        },

        blog: {
            name: 'Blog',
            icon: '📝',
            description: 'Blog with featured post, recent articles, and newsletter signup',
            color: '#0abde3',
            components: [
                { type: 'navbar', opts: { brand: 'TheBlog', links: ['Home', 'Articles', 'Categories', 'About'] } },
                { type: 'section', opts: {}, override: `
                    <section style="padding:80px 40px;background:linear-gradient(135deg,#0a0a15,#161625);text-align:center;">
                        <p style="font-size:14px;text-transform:uppercase;letter-spacing:3px;color:#0abde3;margin-bottom:16px;">Featured Article</p>
                        <h1 style="font-size:48px;font-weight:800;letter-spacing:-2px;margin-bottom:20px;max-width:800px;margin-left:auto;margin-right:auto;">The Future of Web Development in 2026</h1>
                        <p style="font-size:16px;max-width:600px;margin:0 auto 32px;opacity:0.7;line-height:1.7;">Exploring the latest trends in AI-powered development, real-time collaboration, and the evolution of no-code tools.</p>
                        <a href="#" style="display:inline-block;padding:14px 36px;background:#0abde3;color:#000;text-decoration:none;border-radius:10px;font-weight:600;">Read Article</a>
                    </section>`
                },
                { type: 'section', opts: {}, override: `
                    <section style="padding:60px 40px;background:#1a1a2e;">
                        <h2 style="font-size:32px;font-weight:800;margin-bottom:40px;text-align:center;">Recent Posts</h2>
                        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:24px;max-width:1000px;margin:0 auto;">
                            <div style="background:#1e1e35;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.06);"><img src="https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=400&q=80" style="width:100%;height:180px;object-fit:cover;"><div style="padding:20px;"><span style="font-size:11px;color:#0abde3;text-transform:uppercase;letter-spacing:1px;">Technology</span><h3 style="font-weight:700;margin:8px 0;">Building AI Tools</h3><p style="font-size:13px;opacity:0.6;">How artificial intelligence is changing the way we build software...</p></div></div>
                            <div style="background:#1e1e35;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.06);"><img src="https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&q=80" style="width:100%;height:180px;object-fit:cover;"><div style="padding:20px;"><span style="font-size:11px;color:#00d68f;text-transform:uppercase;letter-spacing:1px;">Tutorial</span><h3 style="font-weight:700;margin:8px 0;">CSS Grid Mastery</h3><p style="font-size:13px;opacity:0.6;">Master CSS Grid with these practical examples and patterns...</p></div></div>
                            <div style="background:#1e1e35;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.06);"><img src="https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=400&q=80" style="width:100%;height:180px;object-fit:cover;"><div style="padding:20px;"><span style="font-size:11px;color:#a855f7;text-transform:uppercase;letter-spacing:1px;">Design</span><h3 style="font-weight:700;margin:8px 0;">Modern UI Trends</h3><p style="font-size:13px;opacity:0.6;">The latest UI design trends shaping 2026 web experiences...</p></div></div>
                        </div>
                    </section>`
                },
                { type: 'footer', opts: { brand: 'TheBlog', text: '© 2026 TheBlog. Written with passion.' } }
            ]
        },

        resume: {
            name: 'Resume',
            icon: '📄',
            description: 'Professional resume with skills, experience, and education',
            color: '#a855f7',
            components: [
                { type: 'section', opts: {}, override: `
                    <section style="padding:80px 40px;background:linear-gradient(135deg,#0a0a15,#1a1a2e);text-align:center;">
                        <div style="width:120px;height:120px;border-radius:50%;background:linear-gradient(135deg,#6c5ce7,#a855f7);margin:0 auto 24px;display:flex;align-items:center;justify-content:center;font-size:48px;font-weight:800;color:#fff;">JD</div>
                        <h1 style="font-size:42px;font-weight:800;letter-spacing:-1px;margin-bottom:8px;">Jane Doe</h1>
                        <p style="font-size:18px;color:#a855f7;margin-bottom:16px;">Senior Full-Stack Developer</p>
                        <p style="font-size:14px;max-width:500px;margin:0 auto;opacity:0.6;line-height:1.7;">Passionate developer with 7+ years of experience building scalable web applications and leading engineering teams.</p>
                    </section>`
                },
                { type: 'section', opts: {}, override: `
                    <section style="padding:60px 40px;background:#161625;">
                        <h2 style="font-size:28px;font-weight:700;margin-bottom:32px;text-align:center;">Skills</h2>
                        <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;max-width:700px;margin:0 auto;">
                            <span style="padding:10px 20px;background:rgba(108,92,231,0.15);border:1px solid rgba(108,92,231,0.3);border-radius:999px;font-size:14px;font-weight:500;">JavaScript</span>
                            <span style="padding:10px 20px;background:rgba(168,85,247,0.15);border:1px solid rgba(168,85,247,0.3);border-radius:999px;font-size:14px;font-weight:500;">React</span>
                            <span style="padding:10px 20px;background:rgba(0,214,143,0.15);border:1px solid rgba(0,214,143,0.3);border-radius:999px;font-size:14px;font-weight:500;">Node.js</span>
                            <span style="padding:10px 20px;background:rgba(10,189,227,0.15);border:1px solid rgba(10,189,227,0.3);border-radius:999px;font-size:14px;font-weight:500;">Python</span>
                            <span style="padding:10px 20px;background:rgba(255,170,44,0.15);border:1px solid rgba(255,170,44,0.3);border-radius:999px;font-size:14px;font-weight:500;">AWS</span>
                            <span style="padding:10px 20px;background:rgba(255,92,124,0.15);border:1px solid rgba(255,92,124,0.3);border-radius:999px;font-size:14px;font-weight:500;">Docker</span>
                            <span style="padding:10px 20px;background:rgba(108,92,231,0.15);border:1px solid rgba(108,92,231,0.3);border-radius:999px;font-size:14px;font-weight:500;">TypeScript</span>
                            <span style="padding:10px 20px;background:rgba(168,85,247,0.15);border:1px solid rgba(168,85,247,0.3);border-radius:999px;font-size:14px;font-weight:500;">MongoDB</span>
                        </div>
                    </section>`
                },
                { type: 'section', opts: {}, override: `
                    <section style="padding:60px 40px;background:#1a1a2e;">
                        <h2 style="font-size:28px;font-weight:700;margin-bottom:32px;text-align:center;">Experience</h2>
                        <div style="max-width:700px;margin:0 auto;">
                            <div style="padding:24px;background:#1e1e35;border-radius:12px;margin-bottom:16px;border-left:3px solid #6c5ce7;">
                                <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;flex-wrap:wrap;gap:8px;"><h3 style="font-weight:700;">Senior Developer – TechCorp</h3><span style="font-size:12px;color:#6c5ce7;">2023 – Present</span></div>
                                <p style="font-size:14px;opacity:0.7;line-height:1.7;">Lead a team of 8 engineers building cloud-native web applications. Improved performance by 40%.</p>
                            </div>
                            <div style="padding:24px;background:#1e1e35;border-radius:12px;margin-bottom:16px;border-left:3px solid #a855f7;">
                                <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;flex-wrap:wrap;gap:8px;"><h3 style="font-weight:700;">Developer – StartupXYZ</h3><span style="font-size:12px;color:#a855f7;">2020 – 2023</span></div>
                                <p style="font-size:14px;opacity:0.7;line-height:1.7;">Built the core product from scratch using React and Node.js. Achieved 100K+ active users.</p>
                            </div>
                        </div>
                    </section>`
                },
                { type: 'footer', opts: { brand: 'Jane Doe', text: 'Available for freelance work • jane@example.com' } }
            ]
        },

        landing: {
            name: 'Landing Page',
            icon: '🚀',
            description: 'Conversion-focused landing page with CTA and features',
            color: '#ffaa2c',
            components: [
                { type: 'navbar', opts: { brand: 'LaunchApp', links: ['Features', 'Pricing', 'About', 'Sign Up'] } },
                { type: 'section', opts: {}, override: `
                    <section style="padding:100px 40px;background:linear-gradient(180deg,#0a0a15 0%,#1a1a2e 100%);text-align:center;">
                        <div style="display:inline-block;padding:8px 20px;background:rgba(255,170,44,0.12);border:1px solid rgba(255,170,44,0.3);border-radius:999px;font-size:12px;color:#ffaa2c;font-weight:600;margin-bottom:24px;">🚀 Now in public beta</div>
                        <h1 style="font-size:56px;font-weight:800;letter-spacing:-2px;margin-bottom:20px;line-height:1.1;">Build faster.<br><span style="background:linear-gradient(135deg,#ffaa2c,#f093fb);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Ship smarter.</span></h1>
                        <p style="font-size:18px;max-width:580px;margin:0 auto 36px;opacity:0.7;line-height:1.7;">The all-in-one platform that helps you build, test, and deploy your applications in record time.</p>
                        <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap;">
                            <a href="#" style="padding:16px 40px;background:linear-gradient(135deg,#ffaa2c,#f5576c);color:#fff;text-decoration:none;border-radius:12px;font-weight:700;font-size:16px;">Get Started Free</a>
                            <a href="#" style="padding:16px 40px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#fff;text-decoration:none;border-radius:12px;font-weight:600;font-size:16px;">Watch Demo</a>
                        </div>
                    </section>`
                },
                { type: 'section', opts: {}, override: `
                    <section style="padding:80px 40px;background:#161625;">
                        <h2 style="font-size:36px;font-weight:800;text-align:center;margin-bottom:48px;">Why Choose Us</h2>
                        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:24px;max-width:1000px;margin:0 auto;">
                            <div style="padding:32px;background:#1e1e35;border-radius:16px;border:1px solid rgba(255,255,255,0.06);text-align:center;"><div style="width:56px;height:56px;background:rgba(108,92,231,0.15);border-radius:14px;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;font-size:24px;">⚡</div><h3 style="font-weight:700;margin-bottom:8px;">Lightning Fast</h3><p style="font-size:13px;opacity:0.6;line-height:1.7;">Deploy in seconds with our optimized build pipeline.</p></div>
                            <div style="padding:32px;background:#1e1e35;border-radius:16px;border:1px solid rgba(255,255,255,0.06);text-align:center;"><div style="width:56px;height:56px;background:rgba(0,214,143,0.15);border-radius:14px;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;font-size:24px;">🔒</div><h3 style="font-weight:700;margin-bottom:8px;">Secure</h3><p style="font-size:13px;opacity:0.6;line-height:1.7;">Enterprise-grade security with SOC 2 compliance.</p></div>
                            <div style="padding:32px;background:#1e1e35;border-radius:16px;border:1px solid rgba(255,255,255,0.06);text-align:center;"><div style="width:56px;height:56px;background:rgba(255,170,44,0.15);border-radius:14px;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;font-size:24px;">🎯</div><h3 style="font-weight:700;margin-bottom:8px;">Scalable</h3><p style="font-size:13px;opacity:0.6;line-height:1.7;">Auto-scaling infrastructure that grows with you.</p></div>
                        </div>
                    </section>`
                },
                { type: 'footer', opts: { brand: 'LaunchApp', text: '© 2026 LaunchApp. All rights reserved.' } }
            ]
        },

        dashboard: {
            name: 'Dashboard',
            icon: '📊',
            description: 'Analytics dashboard with charts, stats, and data cards',
            color: '#ff5c7c',
            components: [
                { type: 'navbar', opts: { brand: 'DashBoard', links: ['Overview', 'Analytics', 'Reports', 'Settings'] } },
                { type: 'section', opts: {}, override: `
                    <section style="padding:32px 40px;background:#161625;">
                        <h2 style="font-size:28px;font-weight:800;margin-bottom:24px;">Dashboard Overview</h2>
                        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;">
                            <div style="padding:24px;background:#1e1e35;border-radius:14px;border:1px solid rgba(255,255,255,0.06);"><p style="font-size:12px;color:#9d9db5;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Total Revenue</p><h3 style="font-size:32px;font-weight:800;background:linear-gradient(135deg,#6c5ce7,#a855f7);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">$48,250</h3><p style="font-size:12px;color:#00d68f;margin-top:4px;">↑ 12.5% from last month</p></div>
                            <div style="padding:24px;background:#1e1e35;border-radius:14px;border:1px solid rgba(255,255,255,0.06);"><p style="font-size:12px;color:#9d9db5;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Active Users</p><h3 style="font-size:32px;font-weight:800;color:#00d68f;">2,847</h3><p style="font-size:12px;color:#00d68f;margin-top:4px;">↑ 8.2% from last week</p></div>
                            <div style="padding:24px;background:#1e1e35;border-radius:14px;border:1px solid rgba(255,255,255,0.06);"><p style="font-size:12px;color:#9d9db5;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Conversion</p><h3 style="font-size:32px;font-weight:800;color:#0abde3;">3.2%</h3><p style="font-size:12px;color:#ff5c7c;margin-top:4px;">↓ 1.1% from last week</p></div>
                            <div style="padding:24px;background:#1e1e35;border-radius:14px;border:1px solid rgba(255,255,255,0.06);"><p style="font-size:12px;color:#9d9db5;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Support Tickets</p><h3 style="font-size:32px;font-weight:800;color:#ffaa2c;">156</h3><p style="font-size:12px;color:#00d68f;margin-top:4px;">↑ 24 resolved today</p></div>
                        </div>
                    </section>`
                },
                { type: 'chart', opts: { title: 'Monthly Revenue', labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], data: [4200, 5100, 3800, 6500, 7200, 4800], chartType: 'bar', dataLabel: 'Revenue ($)' } },
                { type: 'footer', opts: { brand: 'DashBoard', text: '© 2026 DashBoard Analytics Platform' } }
            ]
        }
    };

    /* ── Prompt Parser ── */
    function parsePrompt(prompt) {
        const lower = prompt.toLowerCase();
        const keywords = {
            template: null,
            theme: 'dark',
            components: []
        };

        // Detect template
        const templateMap = {
            portfolio: ['portfolio', 'personal', 'cv', 'resume', 'photographer', 'artist', 'freelancer', 'developer site'],
            ecommerce: ['ecommerce', 'e-commerce', 'shop', 'store', 'product', 'buy', 'sell', 'marketplace', 'retail', 'fashion', 'electronics', 'clothing'],
            blog: ['blog', 'article', 'news', 'journal', 'magazine'],
            resume: ['resume', 'cv', 'curriculum'],
            landing: ['landing', 'launch', 'startup', 'saas', 'app', 'company', 'corporate', 'business', 'agency', 'consulting', 'education', 'school', 'university', 'course', 'academy', 'hospital', 'clinic', 'medical', 'healthcare', 'doctor', 'dental', 'restaurant', 'food', 'cafe', 'bistro', 'dining', 'menu', 'bakery'],
            dashboard: ['dashboard', 'analytics', 'admin', 'panel', 'stats', 'crm', 'metrics']
        };

        for (const [key, words] of Object.entries(templateMap)) {
            if (words.some(w => lower.includes(w))) {
                keywords.template = key;
                break;
            }
        }

        // Detect theme
        if (lower.includes('light') || lower.includes('white')) keywords.theme = 'light';
        if (lower.includes('dark') || lower.includes('night')) keywords.theme = 'dark';

        // Detect specific components
        const componentMap = {
            navbar: ['navbar', 'navigation', 'nav', 'header', 'menu'],
            hero: ['hero', 'banner', 'header section'],
            about: ['about', 'bio', 'introduction'],
            contact: ['contact', 'form', 'email'],
            footer: ['footer', 'bottom'],
            carousel: ['carousel', 'slider', 'slideshow'],
            chart: ['chart', 'graph', 'statistics'],
            map: ['map', 'location'],
            counter: ['counter', 'number'],
            accordion: ['accordion', 'faq', 'questions'],
            tabs: ['tabs', 'tabbed'],
            modal: ['modal', 'popup', 'dialog'],
            '3d-cube': ['3d', 'cube', 'three', 'threejs'],
            video: ['video', 'youtube']
        };

        for (const [comp, words] of Object.entries(componentMap)) {
            if (words.some(w => lower.includes(w))) {
                keywords.components.push(comp);
            }
        }

        // Default to landing if no template detected
        if (!keywords.template) {
            keywords.template = 'landing';
        }

        return keywords;
    }

    /* ── Generate from prompt ── */
    function generateFromPrompt(prompt) {
        const parsed = parsePrompt(prompt);
        const template = library[parsed.template];
        if (!template) return null;

        return {
            template: parsed.template,
            theme: parsed.theme,
            components: template.components,
            extra: parsed.components
        };
    }

    /* ── Get template list for marketplace ── */
    function getAll() {
        return Object.entries(library).map(([key, t]) => ({
            id: key,
            name: t.name,
            icon: t.icon,
            description: t.description,
            color: t.color
        }));
    }

    function get(id) {
        return library[id] || null;
    }

    return { parsePrompt, generateFromPrompt, getAll, get };
})();
