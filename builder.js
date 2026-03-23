/* ═══════════════════════════════════════════════════════════
   EASE IT – MAIN BUILDER APPLICATION
   Central controller: drag-drop, selection, properties,
   undo/redo, voice commands, theme, modals
   ═══════════════════════════════════════════════════════════ */

(function () {
    'use strict';

    /* ── State ── */
    const state = {
        components: [],       // { id, type, element }
        selected: null,       // currently selected component id
        theme: 'dark',
        undoStack: [],
        redoStack: [],
        recognition: null     // Web Speech API
    };

    /* ── DOM refs (cached after DOMContentLoaded) ── */
    let canvas, canvasEmptyState;
    let propEditor, noSelectionMsg;
    let propContent, propLink, propFontsize, propFontsizeVal;
    let propFontweight, propColor, propBgcolor, propPadding, propPaddingVal;
    let propMargin, propMarginVal, propRadius, propRadiusVal, propAnimation;
    let promptInput;

    /* ═══════════════════════════════════════
       INITIALIZATION
       ═══════════════════════════════════════ */
    document.addEventListener('DOMContentLoaded', () => {
        cacheDom();
        Preview.init();
        initSortable();
        bindToolbar();
        bindPanelTabs();
        bindProperties();
        bindModals();
        bindSearch();
        bindKeys();
        initVoice();
        populateTemplateMarketplace();
        updateEmptyState();
        schedulePreview();
    });

    function cacheDom() {
        canvas = document.getElementById('canvas');
        canvasEmptyState = document.getElementById('canvas-empty-state');
        propEditor = document.getElementById('property-editor');
        noSelectionMsg = document.getElementById('no-selection-msg');
        propContent = document.getElementById('prop-content');
        propLink = document.getElementById('prop-link');
        propFontsize = document.getElementById('prop-fontsize');
        propFontsizeVal = document.getElementById('prop-fontsize-val');
        propFontweight = document.getElementById('prop-fontweight');
        propColor = document.getElementById('prop-color');
        propBgcolor = document.getElementById('prop-bgcolor');
        propPadding = document.getElementById('prop-padding');
        propPaddingVal = document.getElementById('prop-padding-val');
        propMargin = document.getElementById('prop-margin');
        propMarginVal = document.getElementById('prop-margin-val');
        propRadius = document.getElementById('prop-radius');
        propRadiusVal = document.getElementById('prop-radius-val');
        propAnimation = document.getElementById('prop-animation');
        promptInput = document.getElementById('prompt-input');
    }

    /* ═══════════════════════════════════════
       SORTABLE – DRAG & DROP
       ═══════════════════════════════════════ */
    function initSortable() {
        // Left panel drag sources
        document.querySelectorAll('.component-grid').forEach(grid => {
            Sortable.create(grid, {
                group: { name: 'builder', pull: 'clone', put: false },
                sort: false,
                animation: 150,
                ghostClass: 'sortable-ghost',
                onEnd: () => {} // nothing special
            });
        });

        // Canvas drop target
        Sortable.create(canvas, {
            group: { name: 'builder', pull: false, put: true },
            animation: 200,
            ghostClass: 'sortable-ghost',
            onAdd(evt) {
                // A component was dropped from the panel
                const draggedEl = evt.item;
                const type = draggedEl.dataset.type;
                if (!type) { draggedEl.remove(); return; }

                // Remove the panel item clone from canvas
                draggedEl.remove();

                // Create real component
                addComponentToCanvas(type, evt.newIndex);
            },
            onSort() {
                saveUndoState();
                schedulePreview();
            }
        });
    }

    /* ═══════════════════════════════════════
       ADD COMPONENT TO CANVAS
       ═══════════════════════════════════════ */
    function addComponentToCanvas(type, index, opts = {}) {
        const comp = ComponentRegistry.create(type, opts);
        if (!comp) return null;

        const wrapper = document.createElement('div');
        wrapper.className = 'canvas-component';
        wrapper.dataset.compId = comp.id;
        wrapper.dataset.compType = comp.type;

        // Toolbar
        wrapper.innerHTML = `
            <div class="component-toolbar">
                <button class="comp-tool-btn" onclick="window._builder.duplicate('${comp.id}')" title="Duplicate"><i class="fas fa-copy"></i></button>
                <button class="comp-tool-btn danger" onclick="window._builder.remove('${comp.id}')" title="Delete"><i class="fas fa-trash"></i></button>
            </div>
            ${comp.html}
        `;

        // Click to select
        wrapper.addEventListener('click', (e) => {
            e.stopPropagation();
            selectComponent(comp.id);
        });

        // Insert at position or append
        if (typeof index === 'number' && index < canvas.children.length) {
            canvas.insertBefore(wrapper, canvas.children[index]);
        } else {
            canvas.appendChild(wrapper);
        }

        state.components.push({ id: comp.id, type: comp.type, element: wrapper, data: comp });
        updateEmptyState();
        saveUndoState();

        // Init 3D if needed
        if (type.startsWith('3d-')) {
            setTimeout(() => {
                const threeWrapper = wrapper.querySelector('.three-canvas-wrapper');
                if (threeWrapper) {
                    const threeType = type.replace('3d-', '');
                    ThreeComponents.init3D(threeWrapper, threeType);
                }
            }, 100);
        }

        // Init chart if needed
        if (type === 'chart') {
            setTimeout(() => {
                const script = wrapper.querySelector('script');
                if (script) {
                    try { eval(script.textContent); } catch (e) { /* chart init */ }
                }
            }, 100);
        }

        schedulePreview();
        toast(`Added ${type} component`, 'success');
        return comp.id;
    }

    /* ═══════════════════════════════════════
       SELECTION & PROPERTIES
       ═══════════════════════════════════════ */
    function selectComponent(id) {
        // Deselect previous
        document.querySelectorAll('.canvas-component.selected').forEach(el => el.classList.remove('selected'));
        
        if (!id) {
            state.selected = null;
            propEditor.classList.add('hidden');
            noSelectionMsg.style.display = '';
            return;
        }

        state.selected = id;
        const entry = state.components.find(c => c.id === id);
        if (!entry) return;

        entry.element.classList.add('selected');
        propEditor.classList.remove('hidden');
        noSelectionMsg.style.display = 'none';

        // Populate properties
        const inner = entry.element.querySelector('[data-id]') || entry.element.firstElementChild?.nextElementSibling || entry.element;
        
        // Content
        propContent.value = inner.textContent?.substring(0, 500).trim() || '';

        // Link
        const link = inner.querySelector('a');
        propLink.value = link ? link.getAttribute('href') : '';

        // Font size
        const computedStyle = window.getComputedStyle(inner);
        const fs = parseInt(computedStyle.fontSize) || 16;
        propFontsize.value = fs;
        propFontsizeVal.textContent = fs + 'px';

        // Font weight
        propFontweight.value = computedStyle.fontWeight || '400';

        // Colors
        propColor.value = rgbToHex(computedStyle.color) || '#ffffff';
        propBgcolor.value = rgbToHex(computedStyle.backgroundColor) || '#1a1a2e';

        // Padding
        const pad = parseInt(computedStyle.padding) || 0;
        propPadding.value = pad;
        propPaddingVal.textContent = pad + 'px';

        // Margin
        const marg = parseInt(computedStyle.margin) || 0;
        propMargin.value = marg;
        propMarginVal.textContent = marg + 'px';

        // Border radius
        const rad = parseInt(computedStyle.borderRadius) || 0;
        propRadius.value = rad;
        propRadiusVal.textContent = rad + 'px';

        // Animation
        const animClass = ['fade', 'slide-up', 'slide-left', 'rotate', 'bounce', 'scale'].find(a => entry.element.classList.contains(`anim-${a}`));
        propAnimation.value = animClass || 'none';

        // Align buttons
        document.querySelectorAll('.prop-align-btn').forEach(btn => {
            btn.classList.toggle('active', computedStyle.textAlign === btn.dataset.align);
        });
    }

    function bindProperties() {
        const apply = () => {
            const entry = state.components.find(c => c.id === state.selected);
            if (!entry) return;
            const inner = entry.element.querySelector('[data-id]') || entry.element.firstElementChild?.nextElementSibling || entry.element;

            inner.style.fontSize = propFontsize.value + 'px';
            propFontsizeVal.textContent = propFontsize.value + 'px';

            inner.style.fontWeight = propFontweight.value;
            inner.style.color = propColor.value;
            inner.style.backgroundColor = propBgcolor.value;

            inner.style.padding = propPadding.value + 'px';
            propPaddingVal.textContent = propPadding.value + 'px';

            inner.style.margin = propMargin.value + 'px';
            propMarginVal.textContent = propMargin.value + 'px';

            inner.style.borderRadius = propRadius.value + 'px';
            propRadiusVal.textContent = propRadius.value + 'px';

            // Animation
            entry.element.classList.remove('anim-fade', 'anim-slide-up', 'anim-slide-left', 'anim-rotate', 'anim-bounce', 'anim-scale');
            if (propAnimation.value !== 'none') {
                entry.element.classList.add(`anim-${propAnimation.value}`);
            }

            schedulePreview();
        };

        // Bind all property inputs
        [propFontsize, propFontweight, propColor, propBgcolor, propPadding, propMargin, propRadius, propAnimation].forEach(el => {
            if (el) el.addEventListener('input', apply);
        });

        // Content editing
        propContent.addEventListener('input', () => {
            const entry = state.components.find(c => c.id === state.selected);
            if (!entry) return;
            // Find the main text nodes inside the component and replace
            const inner = entry.element.querySelector('[data-id]') || entry.element;
            const textNodes = inner.querySelectorAll('p, h1, h2, h3, h4, span, a, button');
            if (textNodes.length > 0) {
                textNodes[0].textContent = propContent.value;
            }
            schedulePreview();
        });

        // Link
        propLink.addEventListener('input', () => {
            const entry = state.components.find(c => c.id === state.selected);
            if (!entry) return;
            const link = entry.element.querySelector('a');
            if (link) link.setAttribute('href', propLink.value);
            schedulePreview();
        });

        // Text align
        document.querySelectorAll('.prop-align-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.prop-align-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const entry = state.components.find(c => c.id === state.selected);
                if (!entry) return;
                const inner = entry.element.querySelector('[data-id]') || entry.element;
                inner.style.textAlign = btn.dataset.align;
                schedulePreview();
            });
        });

        // Duplicate & Delete buttons
        document.getElementById('btn-duplicate').addEventListener('click', () => {
            if (state.selected) duplicateComponent(state.selected);
        });
        document.getElementById('btn-delete').addEventListener('click', () => {
            if (state.selected) removeComponent(state.selected);
        });
    }

    /* ═══════════════════════════════════════
       COMPONENT ACTIONS
       ═══════════════════════════════════════ */
    function duplicateComponent(id) {
        const entry = state.components.find(c => c.id === id);
        if (!entry) return;
        const idx = [...canvas.querySelectorAll('.canvas-component')].indexOf(entry.element) + 1;
        addComponentToCanvas(entry.type, idx);
        toast('Component duplicated', 'info');
    }

    function removeComponent(id) {
        const idx = state.components.findIndex(c => c.id === id);
        if (idx === -1) return;
        const entry = state.components[idx];

        // Cleanup 3D
        const threeWrapper = entry.element.querySelector('.three-canvas-wrapper');
        if (threeWrapper) ThreeComponents.cleanup(threeWrapper);

        entry.element.remove();
        state.components.splice(idx, 1);

        if (state.selected === id) selectComponent(null);
        updateEmptyState();
        saveUndoState();
        schedulePreview();
        toast('Component removed', 'info');
    }

    // Expose to inline onclick handlers
    window._builder = {
        duplicate: duplicateComponent,
        remove: removeComponent
    };

    /* ═══════════════════════════════════════
       TOOLBAR BINDINGS
       ═══════════════════════════════════════ */
    function bindToolbar() {
        // Undo / Redo
        document.getElementById('btn-undo').addEventListener('click', undo);
        document.getElementById('btn-redo').addEventListener('click', redo);

        // Prompt generate
        document.getElementById('btn-generate').addEventListener('click', handleGenerate);
        promptInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') handleGenerate();
        });

        // Voice
        document.getElementById('btn-voice').addEventListener('click', toggleVoice);

        // Theme toggle
        document.getElementById('btn-theme-toggle').addEventListener('click', toggleTheme);

        // Preview modes (toolbar)
        document.querySelectorAll('.preview-mode-btn[data-mode]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.preview-mode-btn[data-mode]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const mode = btn.dataset.mode;
                canvas.className = `canvas-${mode}`;
                Preview.setMode(mode);
            });
        });

        // Full preview
        document.getElementById('btn-preview').addEventListener('click', openFullPreview);

        // Export
        document.getElementById('btn-export').addEventListener('click', openExportModal);

        // Deploy
        document.getElementById('btn-deploy').addEventListener('click', openDeployModal);

        // Templates
        document.getElementById('btn-templates').addEventListener('click', openTemplateModal);

        // Collapse left panel
        document.getElementById('btn-collapse-left').addEventListener('click', () => {
            document.getElementById('panel-left').classList.toggle('collapsed');
        });
    }

    /* ═══════════════════════════════════════
       PANEL TABS (right)
       ═══════════════════════════════════════ */
    function bindPanelTabs() {
        document.querySelectorAll('.panel-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.panel-tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                tab.classList.add('active');
                const target = document.getElementById(tab.dataset.tab === 'properties' ? 'properties-panel' : 'preview-panel');
                if (target) target.classList.add('active');
                if (tab.dataset.tab === 'preview-tab') {
                    Preview.update(canvas, state.theme);
                }
            });
        });
    }

    /* ═══════════════════════════════════════
       PROMPT GENERATION
       ═══════════════════════════════════════ */
    function handleGenerate() {
        const prompt = promptInput.value.trim();
        if (!prompt) {
            toast('Please enter a description', 'error');
            return;
        }

        const result = Templates.generateFromPrompt(prompt);
        if (!result) {
            toast('Could not understand the prompt', 'error');
            return;
        }

        // Set theme
        if (result.theme === 'light') {
            state.theme = 'light';
            document.documentElement.dataset.theme = 'light';
        }

        // Clear canvas
        clearCanvas();

        // Add template components
        result.components.forEach(comp => {
            if (comp.override) {
                addRawHTMLToCanvas(comp.override, comp.type);
            } else {
                addComponentToCanvas(comp.type, undefined, comp.opts || {});
            }
        });

        // Add extra components requested
        result.extra.forEach(type => {
            if (!result.components.some(c => c.type === type)) {
                addComponentToCanvas(type);
            }
        });

        promptInput.value = '';
        toast(`Generated ${result.template} layout!`, 'success');
        schedulePreview();
    }

    function addRawHTMLToCanvas(html, type) {
        const id = `raw-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
        const wrapper = document.createElement('div');
        wrapper.className = 'canvas-component';
        wrapper.dataset.compId = id;
        wrapper.dataset.compType = type || 'section';

        wrapper.innerHTML = `
            <div class="component-toolbar">
                <button class="comp-tool-btn" onclick="window._builder.duplicate('${id}')" title="Duplicate"><i class="fas fa-copy"></i></button>
                <button class="comp-tool-btn danger" onclick="window._builder.remove('${id}')" title="Delete"><i class="fas fa-trash"></i></button>
            </div>
            ${html}
        `;

        wrapper.addEventListener('click', (e) => {
            e.stopPropagation();
            selectComponent(id);
        });

        canvas.appendChild(wrapper);
        state.components.push({ id, type: type || 'section', element: wrapper, data: null });
        updateEmptyState();
    }

    function clearCanvas() {
        // Cleanup 3D
        state.components.forEach(c => {
            const tw = c.element.querySelector('.three-canvas-wrapper');
            if (tw) ThreeComponents.cleanup(tw);
        });
        canvas.innerHTML = `<div id="canvas-empty-state"><i class="fas fa-plus-circle"></i><h3>Drag components here</h3><p>or use the prompt bar to generate a layout</p></div>`;
        canvasEmptyState = document.getElementById('canvas-empty-state');
        state.components = [];
        selectComponent(null);
    }

    /* ═══════════════════════════════════════
       TEMPLATE MARKETPLACE
       ═══════════════════════════════════════ */
    function populateTemplateMarketplace() {
        const grid = document.getElementById('template-grid');
        const templates = Templates.getAll();
        grid.innerHTML = templates.map(t => `
            <div class="template-card" data-template="${t.id}">
                <div class="template-thumb" style="background:linear-gradient(135deg, ${t.color}22, ${t.color}44);">
                    <span>${t.icon}</span>
                </div>
                <div class="template-info">
                    <h4>${t.name}</h4>
                    <p>${t.description}</p>
                </div>
            </div>
        `).join('');

        grid.querySelectorAll('.template-card').forEach(card => {
            card.addEventListener('click', () => {
                const tmpl = Templates.get(card.dataset.template);
                if (!tmpl) return;
                clearCanvas();
                tmpl.components.forEach(comp => {
                    if (comp.override) {
                        addRawHTMLToCanvas(comp.override, comp.type);
                    } else {
                        addComponentToCanvas(comp.type, undefined, comp.opts || {});
                    }
                });
                closeModal('template-modal');
                toast(`Loaded ${tmpl.name} template`, 'success');
                schedulePreview();
            });
        });
    }

    /* ═══════════════════════════════════════
       MODALS
       ═══════════════════════════════════════ */
    function bindModals() {
        // Template modal
        document.getElementById('btn-close-templates').addEventListener('click', () => closeModal('template-modal'));
        
        // Deploy modal
        document.getElementById('btn-close-deploy').addEventListener('click', () => closeModal('deploy-modal'));
        document.getElementById('btn-deploy-netlify').addEventListener('click', handleNetlifyDeploy);
        document.getElementById('btn-deploy-local').addEventListener('click', handleLocalDeploy);

        // Export modal
        document.getElementById('btn-close-export').addEventListener('click', () => closeModal('export-modal'));
        document.getElementById('btn-export-html').addEventListener('click', () => {
            Export.downloadHTML(canvas, state.theme);
            toast('Downloaded index.html', 'success');
        });
        document.getElementById('btn-export-css').addEventListener('click', () => {
            Export.downloadCSS(state.theme);
            toast('Downloaded style.css', 'success');
        });
        document.getElementById('btn-export-js').addEventListener('click', () => {
            Export.downloadJS(canvas);
            toast('Downloaded script.js', 'success');
        });
        document.getElementById('btn-export-all').addEventListener('click', () => {
            Export.downloadAll(canvas, state.theme);
            toast('Downloading all files…', 'success');
        });

        // Full preview
        document.getElementById('btn-close-fullpreview').addEventListener('click', () => closeModal('fullpreview-modal'));
        document.querySelectorAll('[data-fullmode]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('[data-fullmode]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                Preview.setMode(btn.dataset.fullmode);
            });
        });

        // Click overlay to close
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.classList.add('hidden');
            });
        });
    }

    function openModal(id) {
        document.getElementById(id).classList.remove('hidden');
    }
    function closeModal(id) {
        document.getElementById(id).classList.add('hidden');
    }
    function openTemplateModal() { openModal('template-modal'); }
    function openDeployModal() { openModal('deploy-modal'); }

    function openExportModal() {
        openModal('export-modal');
        // Show preview
        const code = Export.generateHTML(canvas, state.theme);
        document.querySelector('#export-code-preview code').textContent = code.substring(0, 2000) + (code.length > 2000 ? '\n\n... (truncated)' : '');
    }

    function openFullPreview() {
        openModal('fullpreview-modal');
        Preview.updateFull(canvas, state.theme);
    }

    /* ═══════════════════════════════════════
       DEPLOY HANDLERS
       ═══════════════════════════════════════ */
    async function handleNetlifyDeploy() {
        const token = document.getElementById('netlify-token').value.trim();
        const siteName = document.getElementById('netlify-site-name').value.trim();
        if (!token) { toast('Please enter your Netlify API token', 'error'); return; }

        showDeployLoading(true);
        try {
            const files = Deploy.generateFiles(canvas, state.theme);
            const url = await Deploy.deployToNetlify(token, files, siteName);
            showDeployResult(url);
            toast('Deployed successfully!', 'success');
        } catch (err) {
            toast(`Deploy failed: ${err.message}`, 'error');
            showDeployLoading(false);
        }
    }

    async function handleLocalDeploy() {
        showDeployLoading(true);
        try {
            const files = Deploy.generateFiles(canvas, state.theme);
            const url = await Deploy.deployLocal(files);
            showDeployResult(url);
            toast('Deployed to local server!', 'success');
        } catch (err) {
            toast(`Deploy failed: ${err.message}`, 'error');
            showDeployLoading(false);
        }
    }

    function showDeployLoading(show) {
        document.getElementById('deploy-loading').classList.toggle('hidden', !show);
        document.getElementById('deploy-result').classList.add('hidden');
    }

    function showDeployResult(url) {
        document.getElementById('deploy-loading').classList.add('hidden');
        const result = document.getElementById('deploy-result');
        result.classList.remove('hidden');
        const link = document.getElementById('deploy-url');
        link.href = url;
        link.textContent = url;
    }

    /* ═══════════════════════════════════════
       THEME TOGGLE
       ═══════════════════════════════════════ */
    function toggleTheme() {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = state.theme;
        const icon = document.querySelector('#btn-theme-toggle i');
        icon.className = state.theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
        schedulePreview();
        toast(`Switched to ${state.theme} theme`, 'info');
    }

    /* ═══════════════════════════════════════
       VOICE COMMANDS (Web Speech API)
       ═══════════════════════════════════════ */
    function initVoice() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) return;

        state.recognition = new SpeechRecognition();
        state.recognition.continuous = false;
        state.recognition.lang = 'en-US';

        state.recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript.toLowerCase().trim();
            toast(`Voice: "${transcript}"`, 'info');
            processVoiceCommand(transcript);
        };

        state.recognition.onend = () => {
            document.getElementById('btn-voice').classList.remove('listening');
        };

        state.recognition.onerror = () => {
            document.getElementById('btn-voice').classList.remove('listening');
        };
    }

    function toggleVoice() {
        if (!state.recognition) {
            toast('Voice not supported in this browser', 'error');
            return;
        }
        const btn = document.getElementById('btn-voice');
        if (btn.classList.contains('listening')) {
            state.recognition.stop();
            btn.classList.remove('listening');
        } else {
            state.recognition.start();
            btn.classList.add('listening');
            toast('Listening… speak a command', 'info');
        }
    }

    function processVoiceCommand(text) {
        // Component additions
        const addMap = {
            'text': 'text', 'paragraph': 'text',
            'heading': 'heading', 'title': 'heading',
            'button': 'button',
            'image': 'image', 'picture': 'image', 'photo': 'image',
            'video': 'video',
            'section': 'section',
            'navbar': 'navbar', 'navigation': 'navbar', 'nav': 'navbar', 'menu': 'navbar',
            'card': 'card',
            'form': 'form', 'contact': 'form',
            'footer': 'footer',
            'counter': 'counter',
            'modal': 'modal', 'popup': 'modal',
            'accordion': 'accordion', 'faq': 'accordion',
            'tabs': 'tabs',
            'carousel': 'carousel', 'slider': 'carousel',
            'map': 'map',
            'chart': 'chart', 'graph': 'chart',
            'cube': '3d-cube', '3d cube': '3d-cube',
            'sphere': '3d-sphere', '3d sphere': '3d-sphere'
        };

        // "add X" commands
        const addMatch = text.match(/add (?:a |an )?(.+)/);
        if (addMatch) {
            const what = addMatch[1].trim();
            const type = addMap[what];
            if (type) {
                addComponentToCanvas(type);
                return;
            }
        }

        // "create X" commands
        const createMatch = text.match(/create (?:a |an )?(.+)/);
        if (createMatch) {
            const what = createMatch[1].trim();
            const type = addMap[what];
            if (type) {
                addComponentToCanvas(type);
                return;
            }
            // If it looks like a full prompt, use generator
            promptInput.value = createMatch[1];
            handleGenerate();
            return;
        }

        // "delete" / "remove"
        if ((text.includes('delete') || text.includes('remove')) && state.selected) {
            removeComponent(state.selected);
            return;
        }

        // "clear" / "clear all"
        if (text.includes('clear all') || text.includes('clear canvas')) {
            clearCanvas();
            toast('Canvas cleared', 'info');
            return;
        }

        // "preview"
        if (text.includes('preview')) {
            openFullPreview();
            return;
        }

        // "export"
        if (text.includes('export') || text.includes('download')) {
            openExportModal();
            return;
        }

        // "dark" / "light" theme
        if (text.includes('dark theme') || text.includes('dark mode')) {
            state.theme = 'dark';
            document.documentElement.dataset.theme = 'dark';
            toast('Switched to dark theme', 'info');
            return;
        }
        if (text.includes('light theme') || text.includes('light mode')) {
            state.theme = 'light';
            document.documentElement.dataset.theme = 'light';
            toast('Switched to light theme', 'info');
            return;
        }

        // Fallback: treat as prompt
        promptInput.value = text;
        handleGenerate();
    }

    /* ═══════════════════════════════════════
       UNDO / REDO
       ═══════════════════════════════════════ */
    function saveUndoState() {
        state.undoStack.push(canvas.innerHTML);
        if (state.undoStack.length > 50) state.undoStack.shift();
        state.redoStack = [];
    }

    function undo() {
        if (state.undoStack.length < 2) { toast('Nothing to undo', 'info'); return; }
        state.redoStack.push(state.undoStack.pop());
        canvas.innerHTML = state.undoStack[state.undoStack.length - 1];
        rebindCanvasComponents();
        schedulePreview();
        toast('Undo', 'info');
    }

    function redo() {
        if (state.redoStack.length === 0) { toast('Nothing to redo', 'info'); return; }
        const html = state.redoStack.pop();
        state.undoStack.push(html);
        canvas.innerHTML = html;
        rebindCanvasComponents();
        schedulePreview();
        toast('Redo', 'info');
    }

    function rebindCanvasComponents() {
        state.components = [];
        canvas.querySelectorAll('.canvas-component').forEach(el => {
            const id = el.dataset.compId;
            const type = el.dataset.compType;
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                selectComponent(id);
            });
            state.components.push({ id, type, element: el, data: null });
        });
        canvasEmptyState = document.getElementById('canvas-empty-state');
        updateEmptyState();
        selectComponent(null);
        // Re-init 3D
        setTimeout(() => ThreeComponents.initAll(), 200);
    }

    /* ═══════════════════════════════════════
       SEARCH
       ═══════════════════════════════════════ */
    function bindSearch() {
        document.getElementById('component-search').addEventListener('input', (e) => {
            const q = e.target.value.toLowerCase();
            document.querySelectorAll('.component-item').forEach(item => {
                const name = item.querySelector('span').textContent.toLowerCase();
                item.style.display = name.includes(q) ? '' : 'none';
            });
        });
    }

    /* ═══════════════════════════════════════
       KEYBOARD SHORTCUTS
       ═══════════════════════════════════════ */
    function bindKeys() {
        document.addEventListener('keydown', (e) => {
            // Don't capture when typing in inputs
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

            if (e.ctrlKey && e.key === 'z') { e.preventDefault(); undo(); }
            if (e.ctrlKey && e.key === 'y') { e.preventDefault(); redo(); }
            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (state.selected) { e.preventDefault(); removeComponent(state.selected); }
            }
            if (e.key === 'Escape') {
                selectComponent(null);
                document.querySelectorAll('.modal-overlay').forEach(m => m.classList.add('hidden'));
            }
            if (e.ctrlKey && e.key === 'd') {
                e.preventDefault();
                if (state.selected) duplicateComponent(state.selected);
            }
        });

        // Click on canvas background = deselect
        canvas.addEventListener('click', (e) => {
            if (e.target === canvas || e.target === canvasEmptyState) {
                selectComponent(null);
            }
        });
    }

    /* ═══════════════════════════════════════
       HELPERS
       ═══════════════════════════════════════ */
    function updateEmptyState() {
        if (canvasEmptyState) {
            canvasEmptyState.classList.toggle('hidden', state.components.length > 0);
        }
    }

    let _previewTimeout = null;
    function schedulePreview() {
        clearTimeout(_previewTimeout);
        _previewTimeout = setTimeout(() => {
            // Update side preview if visible
            const previewTab = document.querySelector('[data-tab="preview-tab"]');
            if (previewTab && previewTab.classList.contains('active')) {
                Preview.update(canvas, state.theme);
            }
        }, 300);
    }

    function rgbToHex(rgb) {
        if (!rgb || rgb === 'transparent' || rgb === 'rgba(0, 0, 0, 0)') return '#1a1a2e';
        const match = rgb.match(/(\d+)/g);
        if (!match || match.length < 3) return '#1a1a2e';
        return '#' + match.slice(0, 3).map(n => parseInt(n).toString(16).padStart(2, '0')).join('');
    }

    /* ── Toast Notifications ── */
    function toast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            info: 'fas fa-info-circle'
        };
        const el = document.createElement('div');
        el.className = `toast ${type}`;
        el.innerHTML = `<i class="${icons[type] || icons.info}"></i><span>${message}</span>`;
        container.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transform = 'translateX(60px)';
            setTimeout(() => el.remove(), 300);
        }, 3000);
    }

    // Save initial state
    setTimeout(() => saveUndoState(), 100);

})();
