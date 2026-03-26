/* ═══════════════════════════════════════════════════════════
   EASE IT – COMPONENT REGISTRY
   All components: basic, dynamic, 3D stubs
   ═══════════════════════════════════════════════════════════ */

const ComponentRegistry = (() => {
    let _idCounter = 0;
    const uid = () => `comp-${++_idCounter}-${Date.now().toString(36)}`;

    /* ── Helper ── */
    const wrap = (id, type, html, styles = {}) => ({
        id,
        type,
        html,
        styles,
        animation: 'none',
        content: ''
    });

    /* ─────────────────────────────
       BASIC COMPONENTS
       ───────────────────────────── */
    const basic = {
        text(opts = {}) {
            const id = uid();
            const text = opts.text || 'This is a paragraph of text. Click to edit.';
            return wrap(id, 'text',
                `<p data-id="${id}" style="padding:16px;font-size:16px;line-height:1.7;color:inherit;">${text}</p>`,
                { padding: '16px', fontSize: '16px' }
            );
        },

        heading(opts = {}) {
            const id = uid();
            const text = opts.text || 'Your Heading Here';
            const tag = opts.tag || 'h2';
            return wrap(id, 'heading',
                `<${tag} data-id="${id}" style="padding:20px;font-size:36px;font-weight:800;letter-spacing:-1px;color:inherit;">${text}</${tag}>`,
                { padding: '20px', fontSize: '36px', fontWeight: '800' }
            );
        },

        button(opts = {}) {
            const id = uid();
            const text = opts.text || 'Click Me';
            return wrap(id, 'button',
                `<div data-id="${id}" style="padding:16px;">
                    <a href="${opts.link || '#'}" style="display:inline-block;padding:14px 32px;background:linear-gradient(135deg,#6c5ce7,#a855f7);color:#fff;text-decoration:none;border-radius:8px;font-weight:600;font-size:16px;transition:transform 0.2s,box-shadow 0.2s;cursor:pointer;" onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 8px 24px rgba(108,92,231,0.35)'" onmouseout="this.style.transform='';this.style.boxShadow=''">${text}</a>
                </div>`,
                { padding: '16px' }
            );
        },

        image(opts = {}) {
            const id = uid();
            const src = opts.src || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80';
            return wrap(id, 'image',
                `<div data-id="${id}" style="padding:8px;">
                    <img src="${src}" alt="${opts.alt || 'Image'}" crossOrigin="anonymous" style="width:100%;height:auto;border-radius:12px;display:block;object-fit:cover;" onerror="this.alt='Image not found'">
                </div>`,
                { padding: '8px' }
            );
        },

        video(opts = {}) {
            const id = uid();
            const src = opts.src || 'https://www.youtube.com/embed/dQw4w9WgXcQ';
            return wrap(id, 'video',
                `<div data-id="${id}" style="padding:16px;">
                    <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px;">
                        <iframe src="${src}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;" allowfullscreen></iframe>
                    </div>
                </div>`,
                { padding: '16px' }
            );
        },

        section(opts = {}) {
            const id = uid();
            const bg = opts.bg || '#1a1a2e';
            return wrap(id, 'section',
                `<section data-id="${id}" style="padding:60px 40px;background:${bg};min-height:200px;">
                    <h2 style="font-size:32px;font-weight:700;margin-bottom:16px;color:inherit;">${opts.title || 'Section Title'}</h2>
                    <p style="font-size:16px;line-height:1.7;max-width:600px;opacity:0.8;color:inherit;">${opts.text || 'Add content to this section by editing its properties or dragging components inside.'}</p>
                </section>`,
                { padding: '60px 40px', backgroundColor: bg }
            );
        },

        navbar(opts = {}) {
            const id = uid();
            const brand = opts.brand || 'Brand';
            const links = opts.links || ['Home', 'About', 'Services', 'Contact'];
            const linksHtml = links.map(l => `<a href="#" style="color:inherit;text-decoration:none;opacity:0.8;transition:opacity 0.2s;font-size:14px;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.8'">${l}</a>`).join('');
            return wrap(id, 'navbar',
                `<nav data-id="${id}" style="display:flex;align-items:center;justify-content:space-between;padding:16px 32px;background:rgba(15,15,26,0.95);backdrop-filter:blur(12px);border-bottom:1px solid rgba(255,255,255,0.06);">
                    <span style="font-size:20px;font-weight:800;background:linear-gradient(135deg,#6c5ce7,#a855f7);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">${brand}</span>
                    <div style="display:flex;gap:24px;align-items:center;">${linksHtml}</div>
                </nav>`,
                { padding: '16px 32px' }
            );
        },

        card(opts = {}) {
            const id = uid();
            return wrap(id, 'card',
                `<div data-id="${id}" style="padding:16px;">
                    <div style="background:#1e1e35;border:1px solid rgba(255,255,255,0.06);border-radius:16px;overflow:hidden;transition:transform 0.3s,box-shadow 0.3s;" onmouseover="this.style.transform='translateY(-4px)';this.style.boxShadow='0 12px 32px rgba(0,0,0,0.3)'" onmouseout="this.style.transform='';this.style.boxShadow=''">
                        <img src="${opts.image || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&q=80'}" alt="Card" style="width:100%;height:180px;object-fit:cover;">
                        <div style="padding:20px;">
                            <h3 style="font-size:18px;font-weight:700;margin-bottom:8px;color:inherit;">${opts.title || 'Card Title'}</h3>
                            <p style="font-size:14px;opacity:0.7;line-height:1.6;color:inherit;">${opts.text || 'A beautiful card component with hover effects and modern styling.'}</p>
                        </div>
                    </div>
                </div>`,
                { padding: '16px' }
            );
        },

        form(opts = {}) {
            const id = uid();
            return wrap(id, 'form',
                `<div data-id="${id}" style="padding:32px;">
                    <form onsubmit="event.preventDefault();alert('Form submitted!');" style="max-width:500px;margin:0 auto;">
                        <h3 style="font-size:24px;font-weight:700;margin-bottom:20px;color:inherit;">${opts.title || 'Contact Us'}</h3>
                        <div style="margin-bottom:14px;"><input type="text" placeholder="Your Name" style="width:100%;padding:12px 16px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:8px;color:inherit;font-size:14px;outline:none;font-family:inherit;"></div>
                        <div style="margin-bottom:14px;"><input type="email" placeholder="Your Email" style="width:100%;padding:12px 16px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:8px;color:inherit;font-size:14px;outline:none;font-family:inherit;"></div>
                        <div style="margin-bottom:14px;"><textarea placeholder="Your Message" rows="4" style="width:100%;padding:12px 16px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:8px;color:inherit;font-size:14px;outline:none;resize:vertical;font-family:inherit;"></textarea></div>
                        <button type="submit" style="padding:12px 32px;background:linear-gradient(135deg,#6c5ce7,#a855f7);color:#fff;border:none;border-radius:8px;font-weight:600;font-size:14px;cursor:pointer;font-family:inherit;">Send Message</button>
                    </form>
                </div>`,
                { padding: '32px' }
            );
        },

        footer(opts = {}) {
            const id = uid();
            return wrap(id, 'footer',
                `<footer data-id="${id}" style="padding:40px 32px;background:#0a0a15;text-align:center;border-top:1px solid rgba(255,255,255,0.06);">
                    <p style="font-size:18px;font-weight:700;margin-bottom:12px;background:linear-gradient(135deg,#6c5ce7,#a855f7);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">${opts.brand || 'Brand'}</p>
                    <p style="font-size:13px;opacity:0.5;color:inherit;">${opts.text || '© 2026 All rights reserved. Built with Ease It.'}</p>
                </footer>`,
                { padding: '40px 32px' }
            );
        }
    };

    /* ─────────────────────────────
       DYNAMIC COMPONENTS
       ───────────────────────────── */
    const dynamic = {
        counter(opts = {}) {
            const id = uid();
            return wrap(id, 'counter',
                `<div data-id="${id}" style="padding:24px;text-align:center;">
                    <h3 style="font-size:16px;font-weight:600;margin-bottom:16px;color:inherit;">${opts.label || 'Counter'}</h3>
                    <div style="display:flex;align-items:center;justify-content:center;gap:16px;">
                        <button onclick="const v=this.parentElement.querySelector('span');v.textContent=parseInt(v.textContent)-1" style="width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.06);color:inherit;font-size:20px;cursor:pointer;font-family:inherit;">−</button>
                        <span style="font-size:48px;font-weight:800;min-width:80px;background:linear-gradient(135deg,#6c5ce7,#a855f7);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">${opts.start || '0'}</span>
                        <button onclick="const v=this.parentElement.querySelector('span');v.textContent=parseInt(v.textContent)+1" style="width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.06);color:inherit;font-size:20px;cursor:pointer;font-family:inherit;">+</button>
                    </div>
                </div>`,
                { padding: '24px' }
            );
        },

        modal(opts = {}) {
            const id = uid();
            const modalId = `modal-${id}`;
            return wrap(id, 'modal',
                `<div data-id="${id}" style="padding:16px;">
                    <button onclick="document.getElementById('${modalId}').style.display='flex'" style="padding:12px 28px;background:linear-gradient(135deg,#6c5ce7,#a855f7);color:#fff;border:none;border-radius:8px;font-weight:600;cursor:pointer;font-family:inherit;">${opts.trigger || 'Open Modal'}</button>
                    <div id="${modalId}" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(8px);align-items:center;justify-content:center;z-index:9999;" onclick="if(event.target===this)this.style.display='none'">
                        <div style="background:#1e1e35;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:32px;max-width:480px;width:90%;position:relative;">
                            <button onclick="this.closest('[id^=modal-]').style.display='none'" style="position:absolute;top:12px;right:12px;width:32px;height:32px;border-radius:8px;border:none;background:rgba(255,255,255,0.06);color:inherit;cursor:pointer;font-size:16px;">✕</button>
                            <h3 style="font-size:22px;font-weight:700;margin-bottom:12px;color:inherit;">${opts.title || 'Modal Title'}</h3>
                            <p style="font-size:14px;opacity:0.7;line-height:1.7;color:inherit;">${opts.text || 'This is a real working modal component. Click outside or the X button to close.'}</p>
                        </div>
                    </div>
                </div>`,
                { padding: '16px' }
            );
        },

        accordion(opts = {}) {
            const id = uid();
            const items = opts.items || [
                { title: 'What is Ease It?', content: 'Ease It is an AI-powered drag and drop website builder with real code export.' },
                { title: 'How does it work?', content: 'Simply drag components to the canvas, customize them, and export real  HTML/CSS/JS.' },
                { title: 'Can I deploy my website?', content: 'Yes! Use the deploy button to publish to Netlify or run a local server.' }
            ];
            const itemsHtml = items.map((item, i) =>
                `<div style="border:1px solid rgba(255,255,255,0.06);border-radius:10px;margin-bottom:8px;overflow:hidden;">
                    <button onclick="const p=this.nextElementSibling;const open=p.style.maxHeight!=='0px'&&p.style.maxHeight;p.style.maxHeight=open?'0px':p.scrollHeight+'px';this.querySelector('i').style.transform=open?'':'rotate(180deg)'" style="width:100%;padding:14px 18px;background:rgba(255,255,255,0.03);border:none;color:inherit;font-size:14px;font-weight:600;cursor:pointer;display:flex;justify-content:space-between;align-items:center;text-align:left;font-family:inherit;">${item.title} <i style="transition:transform 0.3s;">▼</i></button>
                    <div style="max-height:0px;overflow:hidden;transition:max-height 0.35s ease;"><p style="padding:14px 18px;font-size:13px;opacity:0.7;line-height:1.7;color:inherit;">${item.content}</p></div>
                </div>`
            ).join('');
            return wrap(id, 'accordion',
                `<div data-id="${id}" style="padding:16px;">${itemsHtml}</div>`,
                { padding: '16px' }
            );
        },

        tabs(opts = {}) {
            const id = uid();
            const tabId = `tabs-${id}`;
            const items = opts.items || [
                { label: 'Tab 1', content: 'Content for the first tab. This is a real working tabs component.' },
                { label: 'Tab 2', content: 'Content for the second tab. Switch between tabs to see different content.' },
                { label: 'Tab 3', content: 'Content for the third tab. Each tab displays its own content.' }
            ];
            const btns = items.map((t, i) =>
                `<button onclick="const tabs=this.closest('[data-tabs]');tabs.querySelectorAll('.tab-btn').forEach(b=>b.style.background='transparent');this.style.background='rgba(108,92,231,0.2)';tabs.querySelectorAll('.tab-pane').forEach(p=>p.style.display='none');tabs.querySelector('[data-pane=\\'${i}\\']').style.display='block'" class="tab-btn" style="padding:10px 20px;border:none;border-radius:8px;background:${i === 0 ? 'rgba(108,92,231,0.2)' : 'transparent'};color:inherit;cursor:pointer;font-weight:500;font-size:13px;transition:background 0.2s;font-family:inherit;">${t.label}</button>`
            ).join('');
            const panes = items.map((t, i) =>
                `<div class="tab-pane" data-pane="${i}" style="display:${i === 0 ? 'block' : 'none'};padding:20px;font-size:14px;line-height:1.7;opacity:0.8;color:inherit;">${t.content}</div>`
            ).join('');
            return wrap(id, 'tabs',
                `<div data-id="${id}" data-tabs style="padding:16px;">
                    <div style="display:flex;gap:4px;background:rgba(255,255,255,0.03);padding:4px;border-radius:10px;margin-bottom:4px;">${btns}</div>
                    ${panes}
                </div>`,
                { padding: '16px' }
            );
        },

        carousel(opts = {}) {
            const id = uid();
            const images = opts.images || [
                'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
                'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&q=80',
                'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80'
            ];
            const slides = images.map((src, i) =>
                `<div class="car-slide" style="min-width:100%;transition:transform 0.5s ease;"><img src="${src}" alt="Slide ${i + 1}" style="width:100%;height:350px;object-fit:cover;border-radius:12px;display:block;"></div>`
            ).join('');
            return wrap(id, 'carousel',
                `<div data-id="${id}" style="padding:16px;">
                    <div style="position:relative;overflow:hidden;border-radius:12px;">
                        <div class="car-track" style="display:flex;" data-slide="0">${slides}</div>
                        <button onclick="const t=this.parentElement.querySelector('.car-track');let s=parseInt(t.dataset.slide)||0;const n=t.children.length;s=(s-1+n)%n;t.dataset.slide=s;t.style.transform='translateX(-'+s*100+'%)'" style="position:absolute;top:50%;left:12px;transform:translateY(-50%);width:40px;height:40px;border-radius:50%;border:none;background:rgba(0,0,0,0.5);color:#fff;font-size:18px;cursor:pointer;backdrop-filter:blur(4px);">‹</button>
                        <button onclick="const t=this.parentElement.querySelector('.car-track');let s=parseInt(t.dataset.slide)||0;const n=t.children.length;s=(s+1)%n;t.dataset.slide=s;t.style.transform='translateX(-'+s*100+'%)'" style="position:absolute;top:50%;right:12px;transform:translateY(-50%);width:40px;height:40px;border-radius:50%;border:none;background:rgba(0,0,0,0.5);color:#fff;font-size:18px;cursor:pointer;backdrop-filter:blur(4px);">›</button>
                    </div>
                </div>`,
                { padding: '16px' }
            );
        },

        map(opts = {}) {
            const id = uid();
            const mapId = `map-${id}`;
            const defaultSrc = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.019112756792!2d-122.41941508468204!3d37.77492977975892!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8085809c6c8f4459%3A0xb10ed6d9b5050fa5!2sSan+Francisco%2C+CA!5e0!3m2!1sen!2sus!4v1510000000000';
            return wrap(id, 'map',
                `<div data-id="${id}" style="padding:16px;">
                    <div style="margin-bottom:8px;display:flex;gap:8px;align-items:center;">
                        <button onclick="(function(btn){if(!navigator.geolocation){alert('Geolocation not supported');return;}btn.textContent='Locating...';navigator.geolocation.getCurrentPosition(function(pos){var lat=pos.coords.latitude,lng=pos.coords.longitude;var iframe=btn.closest('[data-id]').querySelector('iframe');iframe.src='https://www.google.com/maps?q='+lat+','+lng+'&output=embed';btn.textContent='Located!';},function(){btn.textContent='Location denied';},{enableHighAccuracy:true,timeout:10000});})(this)" style="padding:8px 16px;background:linear-gradient(135deg,#6c5ce7,#a855f7);color:#fff;border:none;border-radius:8px;font-size:12px;cursor:pointer;font-weight:600;font-family:inherit;">&#x1F4CD; Use My Location</button>
                    </div>
                    <div style="border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,0.06);">
                        <iframe id="${mapId}" src="${opts.src || defaultSrc}" style="width:100%;height:300px;border:none;" allowfullscreen loading="lazy"></iframe>
                    </div>
                </div>`,
                { padding: '16px' }
            );
        },

        chart(opts = {}) {
            const id = uid();
            const chartId = `chart-${id}`;
            return wrap(id, 'chart',
                `<div data-id="${id}" style="padding:24px;">
                    <h3 style="font-size:16px;font-weight:600;margin-bottom:16px;color:inherit;">${opts.title || 'Statistics'}</h3>
                    <canvas id="${chartId}" style="max-height:300px;"></canvas>
                    <script>
                    (function(){
                        const ctx=document.getElementById('${chartId}');
                        if(ctx && typeof Chart !== 'undefined'){
                            new Chart(ctx,{
                                type:'${opts.chartType || 'bar'}',
                                data:{
                                    labels:${JSON.stringify(opts.labels || ['Jan','Feb','Mar','Apr','May','Jun'])},
                                    datasets:[{
                                        label:'${opts.dataLabel || 'Data'}',
                                        data:${JSON.stringify(opts.data || [12,19,8,15,22,10])},
                                        backgroundColor:['rgba(108,92,231,0.7)','rgba(168,85,247,0.7)','rgba(0,214,143,0.7)','rgba(255,170,44,0.7)','rgba(10,189,227,0.7)','rgba(255,92,124,0.7)'],
                                        borderColor:['#6c5ce7','#a855f7','#00d68f','#ffaa2c','#0abde3','#ff5c7c'],
                                        borderWidth:2,
                                        borderRadius:6
                                    }]
                                },
                                options:{
                                    responsive:true,
                                    plugins:{legend:{labels:{color:'#9d9db5'}}},
                                    scales:{y:{ticks:{color:'#6b6b85'},grid:{color:'rgba(255,255,255,0.04)'}},x:{ticks:{color:'#6b6b85'},grid:{color:'rgba(255,255,255,0.04)'}}}
                                }
                            });
                        }
                    })();
                    <\/script>
                </div>`,
                { padding: '24px' }
            );
        }
    };

    /* ─────────────────────────────
       3D COMPONENTS (stubs – delegate to ThreeComponents)
       ───────────────────────────── */
    const threeD = {
        '3d-cube'(opts = {}) {
            const id = uid();
            return wrap(id, '3d-cube',
                `<div data-id="${id}" data-3d="cube" style="padding:16px;"><div class="three-canvas-wrapper" style="width:100%;height:300px;border-radius:12px;overflow:hidden;background:#0a0a15;"></div></div>`,
                { padding: '16px' }
            );
        },
        '3d-sphere'(opts = {}) {
            const id = uid();
            return wrap(id, '3d-sphere',
                `<div data-id="${id}" data-3d="sphere" style="padding:16px;"><div class="three-canvas-wrapper" style="width:100%;height:300px;border-radius:12px;overflow:hidden;background:#0a0a15;"></div></div>`,
                { padding: '16px' }
            );
        },
        '3d-card'(opts = {}) {
            const id = uid();
            return wrap(id, '3d-card',
                `<div data-id="${id}" data-3d="card" style="padding:16px;"><div class="three-canvas-wrapper" style="width:100%;height:300px;border-radius:12px;overflow:hidden;background:#0a0a15;"></div></div>`,
                { padding: '16px' }
            );
        },
        '3d-text'(opts = {}) {
            const id = uid();
            return wrap(id, '3d-text',
                `<div data-id="${id}" data-3d="text" style="padding:16px;"><div class="three-canvas-wrapper" style="width:100%;height:300px;border-radius:12px;overflow:hidden;background:#0a0a15;"></div></div>`,
                { padding: '16px' }
            );
        },
        '3d-bg'(opts = {}) {
            const id = uid();
            return wrap(id, '3d-bg',
                `<div data-id="${id}" data-3d="bg" style="padding:16px;"><div class="three-canvas-wrapper" style="width:100%;height:400px;border-radius:12px;overflow:hidden;background:#0a0a15;"></div></div>`,
                { padding: '16px' }
            );
        }
    };

    /* ── Public API ── */
    return {
        create(type, opts = {}) {
            if (basic[type]) return basic[type](opts);
            if (dynamic[type]) return dynamic[type](opts);
            if (threeD[type]) return threeD[type](opts);
            console.warn(`Unknown component type: ${type}`);
            return null;
        },
        getCategories() {
            return {
                basic: Object.keys(basic),
                dynamic: Object.keys(dynamic),
                threeD: Object.keys(threeD)
            };
        }
    };
})();
