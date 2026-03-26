/* ═══════════════════════════════════════════════════════════
   EASE IT – SECTION MAPPER (POLISHED LAYOUT MODE)
   Clean, sleek, professional section generators
   No images — only simple text icons. Accordion FAQs.
   Chart-ready stats. Boxed doctor/team cards.
   ═══════════════════════════════════════════════════════════ */

const SectionMapper = (() => {
    'use strict';

    function mapSectionsToComponents(sections) {
        if (!Array.isArray(sections)) return [];
        return sections.map(section => {
            if (section.html) return { method: 'raw', html: section.html, type: norm(section.type || 'section') };
            const mapped = mapToBuiltIn(section);
            if (mapped) return mapped;
            return { method: 'raw', html: generateDynamic(section), type: norm(section.type || 'section') };
        }).filter(Boolean);
    }

    function mapToBuiltIn(section) {
        const type = (section.type || '').toLowerCase();
        if (type === 'navbar') return { method: 'component', type: 'navbar', opts: { brand: section.brand || section.title || 'Brand', links: section.links || section.items || ['Home','About','Services','Contact'] } };
        if (type === 'chart') return { method: 'component', type: 'chart', opts: { title: section.title || 'Statistics', labels: section.labels || ['Q1','Q2','Q3','Q4'], data: section.data || section.values || [25,50,75,100], chartType: section.chartType || 'bar', dataLabel: section.dataLabel || 'Value' } };
        return null;
    }

    function generateDynamic(section) {
        const t = (section.type || 'section').toLowerCase();
        const title = section.title || 'Section';
        const sub = section.subtitle || section.content || '';
        const items = section.items || [];
        const bg = section.style?.background || '#1a1a2e';
        if (t === 'hero') return heroHTML(title, sub);
        if (t === 'services' || t === 'features') return servicesHTML(title, items, bg);
        if (t === 'team' || t === 'doctors') return doctorsHTML(title, items, bg);
        if (t === 'testimonials') return testHTML(title, items, bg);
        if (t === 'stats') return statsHTML(title, items, section, bg);
        if (t === 'pricing') return pricingHTML(title, items, bg);
        if (t === 'gallery' || t === 'menu') return menuHTML(title, items, bg);
        if (t === 'faq') return faqHTML(title, items, bg);
        if (t === 'cta') return ctaHTML(title, sub);
        if (t === 'contact') return contactHTML(title, section, bg);
        if (t === 'products') return productsHTML(title, items, bg);
        if (t === 'courses') return coursesHTML(title, items, bg);
        if (t === 'about') return aboutHTML(title, sub, bg);
        if (t === 'footer') return footerHTML(section);
        if (t === 'portfolio-grid' || t === 'blog-posts') return servicesHTML(title, items, bg);
        return defaultHTML(title, sub, bg);
    }

    /* ── HERO ── */
    function heroHTML(t, s) {
        return `<section style="padding:100px 40px 80px;background:linear-gradient(180deg,#0a0a15 0%,#12122a 100%);text-align:center;">
<p style="font-size:13px;text-transform:uppercase;letter-spacing:3px;color:#6c5ce7;margin-bottom:16px;font-weight:500;">Welcome</p>
<h1 style="font-size:48px;font-weight:800;letter-spacing:-1.5px;margin-bottom:20px;color:#fff;line-height:1.15;">${esc(t)}</h1>
<p style="font-size:16px;max-width:560px;margin:0 auto 36px;color:rgba(255,255,255,0.55);line-height:1.8;">${esc(s)}</p>
<div style="display:flex;gap:12px;justify-content:center;">
<a href="#" style="padding:14px 36px;background:#6c5ce7;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;">Get Started</a>
<a href="#" style="padding:14px 36px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);color:rgba(255,255,255,0.8);text-decoration:none;border-radius:8px;font-weight:500;font-size:14px;">Learn More</a>
</div></section>`;
    }

    /* ── SERVICES / FEATURES — clean boxed cards with simple text icons ── */
    function servicesHTML(t, items, bg) {
        const icons = ['✦','◈','▣','◉','⬡','✧','◆','⊞','▲','⬢'];
        const cards = items.map((i, idx) => {
            const n = typeof i === 'string' ? i : (i.title || i.name || 'Service');
            const d = typeof i === 'string' ? '' : (i.description || i.content || i.desc || '');
            return `<div style="padding:28px 24px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:10px;">
<div style="width:40px;height:40px;border-radius:8px;background:rgba(108,92,231,0.08);display:flex;align-items:center;justify-content:center;margin-bottom:16px;font-size:16px;color:#6c5ce7;">${icons[idx % icons.length]}</div>
<h3 style="font-size:15px;font-weight:600;color:#fff;margin-bottom:8px;">${esc(n)}</h3>
<p style="font-size:13px;color:rgba(255,255,255,0.45);line-height:1.7;">${esc(d)}</p>
</div>`;
        }).join('');
        return `<section style="padding:70px 40px;background:${bg};">
<h2 style="font-size:28px;font-weight:700;text-align:center;color:#fff;margin-bottom:12px;">${esc(t)}</h2>
<p style="font-size:13px;text-align:center;color:rgba(255,255,255,0.4);margin-bottom:40px;">What we offer</p>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;max-width:1000px;margin:0 auto;">${cards}</div>
</section>`;
    }

    /* ── DOCTORS / TEAM — person icon, name + specialty + experience, boxed ── */
    function doctorsHTML(t, items, bg) {
        const members = items.map(i => {
            const n = typeof i === 'string' ? i : (i.name || i.title || 'Dr. Smith');
            const r = typeof i === 'string' ? '' : (i.role || i.position || i.specialty || '');
            const exp = typeof i === 'string' ? '' : (i.experience || '');
            return `<div style="padding:28px 20px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:10px;text-align:center;">
<div style="width:56px;height:56px;border-radius:50%;background:rgba(108,92,231,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;font-size:24px;color:rgba(255,255,255,0.5);">👤</div>
<h3 style="font-size:15px;font-weight:600;color:#fff;margin-bottom:4px;">${esc(n)}</h3>
<p style="font-size:12px;color:#6c5ce7;margin-bottom:4px;font-weight:500;">${esc(r)}</p>
${exp ? `<p style="font-size:11px;color:rgba(255,255,255,0.35);">${esc(exp)}</p>` : ''}
</div>`;
        }).join('');
        return `<section style="padding:70px 40px;background:${bg};">
<h2 style="font-size:28px;font-weight:700;text-align:center;color:#fff;margin-bottom:12px;">${esc(t)}</h2>
<p style="font-size:13px;text-align:center;color:rgba(255,255,255,0.4);margin-bottom:40px;">Our experienced professionals</p>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px;max-width:900px;margin:0 auto;">${members}</div>
</section>`;
    }

    /* ── TESTIMONIALS — minimal quote cards ── */
    function testHTML(t, items, bg) {
        const cards = items.map(i => {
            const n = typeof i === 'string' ? 'Customer' : (i.name || i.author || 'Customer');
            const txt = typeof i === 'string' ? i : (i.text || i.content || i.quote || '');
            const r = typeof i === 'string' ? '' : (i.role || i.position || '');
            return `<div style="padding:24px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:10px;">
<p style="font-size:13px;line-height:1.8;color:rgba(255,255,255,0.6);margin-bottom:16px;font-style:italic;">"${esc(txt)}"</p>
<div style="display:flex;align-items:center;gap:10px;">
<div style="width:32px;height:32px;border-radius:50%;background:rgba(108,92,231,0.1);display:flex;align-items:center;justify-content:center;font-size:14px;color:rgba(255,255,255,0.4);">👤</div>
<div><p style="font-size:13px;font-weight:600;color:#fff;">${esc(n)}</p>
<p style="font-size:11px;color:rgba(255,255,255,0.35);">${esc(r)}</p></div>
</div></div>`;
        }).join('');
        return `<section style="padding:70px 40px;background:${bg};">
<h2 style="font-size:28px;font-weight:700;text-align:center;color:#fff;margin-bottom:40px;">${esc(t)}</h2>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px;max-width:1000px;margin:0 auto;">${cards}</div>
</section>`;
    }

    /* ── STATS — numerical records + inline bar chart ── */
    function statsHTML(t, items, section, bg) {
        const colors = ['#6c5ce7','#00d68f','#0abde3','#ffaa2c','#ff5c7c','#a855f7'];
        const statCards = items.map((i, idx) => {
            const l = typeof i === 'string' ? i : (i.label || i.title || 'Stat');
            const v = typeof i === 'string' ? '100+' : (i.value || i.number || '100+');
            const c = colors[idx % colors.length];
            return `<div style="text-align:center;padding:24px 16px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:10px;">
<p style="font-size:32px;font-weight:800;color:${c};margin-bottom:6px;letter-spacing:-1px;">${esc(String(v))}</p>
<p style="font-size:12px;color:rgba(255,255,255,0.4);text-transform:uppercase;letter-spacing:1px;">${esc(l)}</p>
</div>`;
        }).join('');

        // Generate inline bar chart from chart data or items
        const chartData = section.chartData || section.chart;
        let chartHTML = '';
        if (chartData) {
            const labels = chartData.labels || [];
            const values = chartData.values || chartData.data || [];
            const maxVal = Math.max(...values, 1);
            const bars = labels.map((label, idx) => {
                const pct = Math.round((values[idx] || 0) / maxVal * 100);
                const c = colors[idx % colors.length];
                return `<div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
<span style="font-size:11px;color:rgba(255,255,255,0.4);width:50px;text-align:right;flex-shrink:0;">${esc(label)}</span>
<div style="flex:1;height:24px;background:rgba(255,255,255,0.03);border-radius:4px;overflow:hidden;">
<div style="height:100%;width:${pct}%;background:${c};border-radius:4px;transition:width 0.5s;"></div>
</div>
<span style="font-size:11px;color:rgba(255,255,255,0.5);width:40px;flex-shrink:0;">${values[idx] || 0}</span>
</div>`;
            }).join('');
            const chartTitle = chartData.title || 'Trend Overview';
            chartHTML = `<div style="margin-top:32px;max-width:600px;margin-left:auto;margin-right:auto;padding:24px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:10px;">
<h3 style="font-size:14px;font-weight:600;color:#fff;margin-bottom:16px;">${esc(chartTitle)}</h3>
${bars}</div>`;
        }

        return `<section style="padding:70px 40px;background:${bg};">
<h2 style="font-size:28px;font-weight:700;text-align:center;color:#fff;margin-bottom:40px;">${esc(t)}</h2>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px;max-width:900px;margin:0 auto;">${statCards}</div>
${chartHTML}</section>`;
    }

    /* ── PRICING — clean tier cards ── */
    function pricingHTML(t, items, bg) {
        const plans = items.map((i, idx) => {
            const n = typeof i === 'string' ? i : (i.name || i.title || 'Plan');
            const p = typeof i === 'string' ? '$0' : (i.price || '$0');
            const f = typeof i === 'string' ? [] : (i.features || []);
            const pop = idx === 1;
            const bdr = pop ? 'border:1px solid rgba(108,92,231,0.4);' : 'border:1px solid rgba(255,255,255,0.06);';
            const fl = f.map(x => `<li style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.03);font-size:12px;color:rgba(255,255,255,0.5);">✓ ${esc(typeof x === 'string' ? x : x.name || '')}</li>`).join('');
            return `<div style="padding:28px 24px;background:rgba(255,255,255,0.02);border-radius:10px;${bdr}text-align:center;display:flex;flex-direction:column;">
${pop ? '<p style="font-size:10px;text-transform:uppercase;letter-spacing:2px;color:#6c5ce7;font-weight:600;margin-bottom:12px;">Most Popular</p>' : ''}
<h3 style="font-size:16px;font-weight:600;color:#fff;margin-bottom:8px;">${esc(n)}</h3>
<p style="font-size:36px;font-weight:800;color:#fff;margin:12px 0;">${esc(String(p))}<span style="font-size:13px;color:rgba(255,255,255,0.3);font-weight:400;">/mo</span></p>
<ul style="list-style:none;text-align:left;margin-bottom:20px;flex:1;">${fl}</ul>
<a href="#" style="display:block;padding:12px;background:${pop ? '#6c5ce7' : 'rgba(255,255,255,0.04)'};color:#fff;text-decoration:none;border-radius:8px;font-weight:500;font-size:13px;">Choose Plan</a>
</div>`;
        }).join('');
        return `<section style="padding:70px 40px;background:${bg};">
<h2 style="font-size:28px;font-weight:700;text-align:center;color:#fff;margin-bottom:40px;">${esc(t)}</h2>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;max-width:900px;margin:0 auto;">${plans}</div>
</section>`;
    }

    /* ── MENU / GALLERY — clean list with prices, no images ── */
    function menuHTML(t, items, bg) {
        const cards = items.map(i => {
            const n = typeof i === 'string' ? i : (i.name || i.title || i.caption || 'Item');
            const d = typeof i === 'string' ? '' : (i.description || i.desc || '');
            const price = typeof i === 'string' ? '' : (i.price || '');
            return `<div style="padding:20px 24px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:10px;display:flex;justify-content:space-between;align-items:flex-start;gap:16px;">
<div style="flex:1;"><h4 style="font-size:14px;font-weight:600;color:#fff;margin-bottom:4px;">${esc(n)}</h4>
${d ? `<p style="font-size:12px;color:rgba(255,255,255,0.4);line-height:1.6;">${esc(d)}</p>` : ''}</div>
${price ? `<span style="font-size:15px;font-weight:700;color:#6c5ce7;white-space:nowrap;">${esc(price)}</span>` : ''}
</div>`;
        }).join('');
        return `<section style="padding:70px 40px;background:${bg};">
<h2 style="font-size:28px;font-weight:700;text-align:center;color:#fff;margin-bottom:40px;">${esc(t)}</h2>
<div style="display:flex;flex-direction:column;gap:8px;max-width:700px;margin:0 auto;">${cards}</div>
</section>`;
    }

    /* ── FAQ — accordion style ── */
    function faqHTML(t, items, bg) {
        const faqs = items.map(i => {
            const q = typeof i === 'string' ? i : (i.question || i.title || i.q || 'Question');
            const a = typeof i === 'string' ? '' : (i.answer || i.content || i.a || '');
            return `<div style="border:1px solid rgba(255,255,255,0.06);border-radius:8px;overflow:hidden;">
<button onclick="const p=this.nextElementSibling;const o=p.style.maxHeight!=='0px'&&p.style.maxHeight;p.style.maxHeight=o?'0px':p.scrollHeight+'px';this.querySelector('.faq-icon').textContent=o?'+':'−'" style="width:100%;padding:16px 20px;background:rgba(255,255,255,0.02);border:none;color:#fff;font-size:13px;font-weight:600;cursor:pointer;display:flex;justify-content:space-between;align-items:center;text-align:left;font-family:inherit;"><span style="flex:1;">${esc(q)}</span><span class="faq-icon" style="font-size:18px;color:rgba(255,255,255,0.3);margin-left:12px;flex-shrink:0;">+</span></button>
<div style="max-height:0px;overflow:hidden;transition:max-height 0.3s ease;"><p style="padding:0 20px 16px;font-size:13px;color:rgba(255,255,255,0.45);line-height:1.8;">${esc(a)}</p></div>
</div>`;
        }).join('');
        return `<section style="padding:70px 40px;background:${bg};">
<h2 style="font-size:28px;font-weight:700;text-align:center;color:#fff;margin-bottom:40px;">${esc(t)}</h2>
<div style="display:flex;flex-direction:column;gap:6px;max-width:700px;margin:0 auto;">${faqs}</div>
</section>`;
    }

    /* ── CTA ── */
    function ctaHTML(t, s) {
        return `<section style="padding:70px 40px;background:#161625;text-align:center;">
<div style="max-width:600px;margin:0 auto;padding:48px 40px;background:rgba(108,92,231,0.06);border:1px solid rgba(108,92,231,0.15);border-radius:12px;">
<h2 style="font-size:28px;font-weight:700;color:#fff;margin-bottom:12px;">${esc(t)}</h2>
<p style="font-size:14px;color:rgba(255,255,255,0.5);margin-bottom:28px;line-height:1.7;">${esc(s)}</p>
<a href="#" style="display:inline-block;padding:14px 40px;background:#6c5ce7;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;">Get Started</a>
</div></section>`;
    }

    /* ── CONTACT — details + form ── */
    function contactHTML(t, section, bg) {
        const addr = section.address || '450 Business Center Dr, Suite 200';
        const phone = section.phone || '(555) 123-4567';
        const email = section.email || 'hello@example.com';
        const hours = section.hours || 'Mon–Fri: 8:00 AM – 6:00 PM';
        return `<section style="padding:70px 40px;background:${bg};">
<h2 style="font-size:28px;font-weight:700;text-align:center;color:#fff;margin-bottom:40px;">${esc(t)}</h2>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:32px;max-width:800px;margin:0 auto;">
<div style="display:flex;flex-direction:column;gap:16px;">
<div style="display:flex;align-items:center;gap:12px;"><span style="font-size:14px;color:rgba(255,255,255,0.3);">📍</span><div><p style="font-size:11px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:1px;">Address</p><p style="font-size:13px;color:rgba(255,255,255,0.7);">${esc(addr)}</p></div></div>
<div style="display:flex;align-items:center;gap:12px;"><span style="font-size:14px;color:rgba(255,255,255,0.3);">📞</span><div><p style="font-size:11px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:1px;">Phone</p><p style="font-size:13px;color:rgba(255,255,255,0.7);">${esc(phone)}</p></div></div>
<div style="display:flex;align-items:center;gap:12px;"><span style="font-size:14px;color:rgba(255,255,255,0.3);">✉</span><div><p style="font-size:11px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:1px;">Email</p><p style="font-size:13px;color:rgba(255,255,255,0.7);">${esc(email)}</p></div></div>
<div style="display:flex;align-items:center;gap:12px;"><span style="font-size:14px;color:rgba(255,255,255,0.3);">🕐</span><div><p style="font-size:11px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:1px;">Hours</p><p style="font-size:13px;color:rgba(255,255,255,0.7);">${esc(hours)}</p></div></div>
</div>
<div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:10px;padding:24px;">
<input placeholder="Your Name" style="width:100%;padding:10px 14px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:6px;color:#fff;margin-bottom:10px;font-size:13px;box-sizing:border-box;outline:none;">
<input placeholder="Your Email" style="width:100%;padding:10px 14px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:6px;color:#fff;margin-bottom:10px;font-size:13px;box-sizing:border-box;outline:none;">
<textarea placeholder="Your Message" rows="3" style="width:100%;padding:10px 14px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:6px;color:#fff;margin-bottom:14px;font-size:13px;resize:none;box-sizing:border-box;font-family:inherit;outline:none;"></textarea>
<button style="width:100%;padding:12px;background:#6c5ce7;color:#fff;border:none;border-radius:6px;font-weight:600;font-size:13px;cursor:pointer;">Send Message</button>
</div></div></section>`;
    }

    /* ── PRODUCTS — boxed cards, no images, simple icons ── */
    function productsHTML(t, items, bg) {
        const icons = ['◈','◆','▣','⬡','✦','◉','⊞','▲'];
        const cards = items.map((i, idx) => {
            const n = typeof i === 'string' ? i : (i.name || i.title || 'Product');
            const p = typeof i === 'string' ? '' : (i.price || '');
            const d = typeof i === 'string' ? '' : (i.description || i.desc || '');
            return `<div style="padding:24px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:10px;">
<div style="width:40px;height:40px;border-radius:8px;background:rgba(0,214,143,0.08);display:flex;align-items:center;justify-content:center;margin-bottom:14px;font-size:16px;color:#00d68f;">${icons[idx % icons.length]}</div>
<h4 style="font-size:14px;font-weight:600;color:#fff;margin-bottom:6px;">${esc(n)}</h4>
${d ? `<p style="font-size:12px;color:rgba(255,255,255,0.4);margin-bottom:10px;line-height:1.6;">${esc(d)}</p>` : ''}
${p ? `<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:16px;font-weight:700;color:#00d68f;">${esc(p)}</span><button style="padding:6px 14px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);color:rgba(255,255,255,0.6);border-radius:6px;font-size:11px;cursor:pointer;font-family:inherit;">Add to Cart</button></div>` : ''}
</div>`;
        }).join('');
        return `<section style="padding:70px 40px;background:${bg};">
<h2 style="font-size:28px;font-weight:700;text-align:center;color:#fff;margin-bottom:40px;">${esc(t)}</h2>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;max-width:1000px;margin:0 auto;">${cards}</div>
</section>`;
    }

    /* ── COURSES — clean cards, no images ── */
    function coursesHTML(t, items, bg) {
        const cards = items.map(i => {
            const n = typeof i === 'string' ? i : (i.name || i.title || 'Course');
            const p = typeof i === 'string' ? '' : (i.price || '');
            const dur = typeof i === 'string' ? '' : (i.duration || '');
            const stu = typeof i === 'string' ? '' : (i.students || '');
            const rat = typeof i === 'string' ? '' : (i.rating || '');
            return `<div style="padding:24px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:10px;">
<h4 style="font-size:14px;font-weight:600;color:#fff;margin-bottom:10px;">${esc(n)}</h4>
<div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
${dur ? `<span style="font-size:11px;color:rgba(255,255,255,0.4);">⏱ ${esc(dur)}</span>` : ''}
${rat ? `<span style="font-size:11px;color:rgba(255,255,255,0.4);">★ ${esc(rat)}</span>` : ''}
${stu ? `<span style="font-size:11px;color:rgba(255,255,255,0.4);">👤 ${esc(stu)}</span>` : ''}
</div>
<div style="display:flex;justify-content:space-between;align-items:center;">
${p ? `<span style="font-size:16px;font-weight:700;color:#0abde3;">${esc(p)}</span>` : ''}
<a href="#" style="padding:6px 14px;background:#6c5ce7;color:#fff;text-decoration:none;border-radius:6px;font-size:11px;font-weight:500;">Enroll</a>
</div></div>`;
        }).join('');
        return `<section style="padding:70px 40px;background:${bg};">
<h2 style="font-size:28px;font-weight:700;text-align:center;color:#fff;margin-bottom:40px;">${esc(t)}</h2>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;max-width:1000px;margin:0 auto;">${cards}</div>
</section>`;
    }

    /* ── ABOUT ── */
    function aboutHTML(t, content, bg) {
        return `<section style="padding:70px 40px;background:${bg};">
<div style="max-width:700px;margin:0 auto;text-align:center;">
<h2 style="font-size:28px;font-weight:700;color:#fff;margin-bottom:20px;">${esc(t)}</h2>
<p style="font-size:14px;line-height:1.9;color:rgba(255,255,255,0.5);">${esc(content)}</p>
</div></section>`;
    }

    /* ── FOOTER — multi-column ── */
    function footerHTML(section) {
        const brand = section.brand || section.title || 'Brand';
        const text = section.text || section.content || '';
        return `<footer style="padding:48px 40px 24px;background:#0a0a15;border-top:1px solid rgba(255,255,255,0.04);">
<div style="max-width:900px;margin:0 auto;display:flex;flex-wrap:wrap;gap:40px;justify-content:space-between;margin-bottom:32px;">
<div><h3 style="font-size:16px;font-weight:700;color:#fff;margin-bottom:12px;">${esc(brand)}</h3>
<p style="font-size:12px;color:rgba(255,255,255,0.35);max-width:250px;line-height:1.7;">${esc(text || 'Building better experiences for everyone.')}</p></div>
<div><h4 style="font-size:12px;font-weight:600;color:rgba(255,255,255,0.5);text-transform:uppercase;letter-spacing:1px;margin-bottom:12px;">Quick Links</h4>
<div style="display:flex;flex-direction:column;gap:8px;"><a href="#" style="font-size:13px;color:rgba(255,255,255,0.4);text-decoration:none;">Home</a><a href="#" style="font-size:13px;color:rgba(255,255,255,0.4);text-decoration:none;">About</a><a href="#" style="font-size:13px;color:rgba(255,255,255,0.4);text-decoration:none;">Services</a><a href="#" style="font-size:13px;color:rgba(255,255,255,0.4);text-decoration:none;">Contact</a></div></div>
<div><h4 style="font-size:12px;font-weight:600;color:rgba(255,255,255,0.5);text-transform:uppercase;letter-spacing:1px;margin-bottom:12px;">Contact</h4>
<div style="display:flex;flex-direction:column;gap:8px;font-size:13px;color:rgba(255,255,255,0.4);"><span>hello@${brand.toLowerCase().replace(/\s/g,'')}.com</span><span>(555) 123-4567</span></div></div>
</div>
<div style="border-top:1px solid rgba(255,255,255,0.04);padding-top:20px;text-align:center;">
<p style="font-size:11px;color:rgba(255,255,255,0.25);">© 2026 ${esc(brand)}. All rights reserved.</p>
</div></footer>`;
    }

    /* ── DEFAULT ── */
    function defaultHTML(t, s, bg) {
        return `<section style="padding:60px 40px;background:${bg};"><h2 style="font-size:28px;font-weight:700;text-align:center;color:#fff;margin-bottom:12px;">${esc(t)}</h2><p style="font-size:14px;max-width:600px;margin:0 auto;color:rgba(255,255,255,0.45);text-align:center;line-height:1.7;">${esc(s)}</p></section>`;
    }

    function norm(type) {
        const t = type.toLowerCase().replace(/[^a-z0-9-]/g, '');
        const m = { hero:'section',services:'section',features:'section',about:'section',team:'section',doctors:'section',testimonials:'section',stats:'section',pricing:'section',gallery:'section',faq:'section',cta:'section',menu:'section',products:'section',courses:'section',contact:'section','blog-posts':'section','portfolio-grid':'section',footer:'section' };
        return m[t] || t;
    }

    function esc(s) { return s ? String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;') : ''; }

    return { mapSectionsToComponents };
})();
