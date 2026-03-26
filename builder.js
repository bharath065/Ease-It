/* ═══════════════════════════════════════════════════════════
   EASE IT – MAIN BUILDER APPLICATION
   Central controller: drag-drop, selection, properties,
   undo/redo, voice commands, theme, modals, sidebar tabs,
   bottom toolbar, zoom, context menu, resize, AI chat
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
        recognition: null,    // Web Speech API
        zoom: 100,
        activeTool: 'select',
        copiedStyle: null,
        showGrid: false,
        overlapMode: false,
        // Page manager
        pages: [],            // { id, name, components, canvasHTML }
        currentPageId: null,
        pageCounter: 1,       // sequential page counter
        // Asset manager
        assets: [],           // { id, name, url, type, file }
        // Project
        project: {
            name: 'Untitled Project'
        }
    };

    /* ── DOM refs (cached after DOMContentLoaded) ── */
    let canvas, canvasEmptyState;
    let propEditor, noSelectionMsg;
    let propContent, propLink, propImageUrl, propImageUrlGroup, propFontsize, propFontsizeVal;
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

        // New UI systems
        initIconRail();
        initBottomToolbar();
        initZoomControls();
        initContextMenu();
        initPanelResize();
        initAIChat();
        initCollapsibleSections();
        updateLayersPanel();
        populateSidebarTemplates();

        // Feature fixes
        initPageManager();
        initAssetUpload();
        initMoveTool();
        initComponentResize();
        initTextEditing();
        initProjectName();
        loadProject();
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
        propImageUrl = document.getElementById('prop-image-url');
        propImageUrlGroup = document.getElementById('prop-image-url-group');
        promptInput = document.getElementById('prompt-input');
    }

    /* ═══════════════════════════════════════
       ICON RAIL – LEFT SIDEBAR TABS
       ═══════════════════════════════════════ */
    function initIconRail() {
        document.querySelectorAll('.rail-btn[data-panel]').forEach(btn => {
            btn.addEventListener('click', () => {
                const panelLeft = document.getElementById('panel-left');
                const targetId = btn.dataset.panel;

                // If clicking the same active tab, toggle collapse
                if (btn.classList.contains('active') && !panelLeft.classList.contains('collapsed')) {
                    panelLeft.classList.add('collapsed');
                    return;
                }

                // Activate this tab
                document.querySelectorAll('.rail-btn[data-panel]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Show corresponding panel
                document.querySelectorAll('.sidebar-panel').forEach(p => p.classList.remove('active'));
                const target = document.getElementById(targetId);
                if (target) target.classList.add('active');

                // Ensure panel is open
                panelLeft.classList.remove('collapsed');
            });
        });

        // Collapse toggle button
        const collapseBtn = document.getElementById('btn-collapse-left');
        if (collapseBtn) {
            collapseBtn.addEventListener('click', () => {
                document.getElementById('panel-left').classList.toggle('collapsed');
            });
        }
    }

    /* ═══════════════════════════════════════
       BOTTOM TOOLBAR
       ═══════════════════════════════════════ */
    function initBottomToolbar() {
        document.querySelectorAll('.btool-btn[data-tool]').forEach(btn => {
            btn.addEventListener('click', () => {
                const tool = btn.dataset.tool;

                // Quick add tools
                const quickAddMap = {
                    'text': 'text',
                    'image': 'image',
                    'section': 'section',
                    'component': null, // opens component panel
                    '3d': '3d-cube',
                    'animation': null, // toggle animation panel
                    'code': null // open export
                };

                if (tool === 'component') {
                    // Switch to components tab
                    const compBtn = document.querySelector('.rail-btn[data-panel="panel-components"]');
                    if (compBtn) compBtn.click();
                    setActiveTool('select');
                    return;
                }

                if (tool === 'animation') {
                    // If a component is selected, expand animation section and scroll
                    if (state.selected) {
                        const animHeader = document.querySelector('[data-collapse="anim-props"]');
                        const animBody = document.getElementById('anim-props');
                        if (animHeader && animBody) {
                            if (animBody.classList.contains('collapsed')) {
                                animHeader.click();
                            }
                            animBody.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }
                        // Switch to properties tab
                        const propsTab = document.querySelector('[data-tab="properties"]');
                        if (propsTab && !propsTab.classList.contains('active')) propsTab.click();
                    } else {
                        toast('Select a component first to apply animation', 'error');
                    }
                    setActiveTool('select');
                    return;
                }

                if (tool === 'overlap') {
                    toggleOverlapMode();
                    setActiveTool('select');
                    return;
                }

                if (tool === 'code') {
                    openExportModal();
                    setActiveTool('select');
                    return;
                }

                if (quickAddMap[tool]) {
                    addComponentToCanvas(quickAddMap[tool]);
                    setActiveTool('select');
                    return;
                }

                setActiveTool(tool);
            });
        });
    }

    function setActiveTool(tool) {
        state.activeTool = tool;
        document.querySelectorAll('.btool-btn[data-tool]').forEach(b => {
            b.classList.toggle('active', b.dataset.tool === tool);
        });
    }

    /* ═══════════════════════════════════════
       ZOOM CONTROLS
       ═══════════════════════════════════════ */
    function initZoomControls() {
        const wrapper = document.getElementById('canvas-wrapper');
        const zoomLevel = document.getElementById('zoom-level');

        const updateZoom = () => {
            wrapper.style.transform = `scale(${state.zoom / 100})`;
            zoomLevel.textContent = state.zoom + '%';
        };

        document.getElementById('btn-zoom-in').addEventListener('click', () => {
            if (state.zoom < 200) { state.zoom += 10; updateZoom(); }
        });
        document.getElementById('btn-zoom-out').addEventListener('click', () => {
            if (state.zoom > 30) { state.zoom -= 10; updateZoom(); }
        });
        document.getElementById('btn-zoom-fit').addEventListener('click', () => {
            state.zoom = 100; updateZoom();
        });

        // Grid toggle
        document.getElementById('btn-grid-toggle').addEventListener('click', () => {
            state.showGrid = !state.showGrid;
            document.getElementById('canvas-area').classList.toggle('show-grid', state.showGrid);
            document.getElementById('btn-grid-toggle').classList.toggle('active', state.showGrid);
        });

        // Mouse wheel zoom (Ctrl + scroll)
        document.getElementById('canvas-area').addEventListener('wheel', (e) => {
            if (e.ctrlKey) {
                e.preventDefault();
                if (e.deltaY < 0 && state.zoom < 200) { state.zoom += 5; }
                else if (e.deltaY > 0 && state.zoom > 30) { state.zoom -= 5; }
                updateZoom();
            }
        }, { passive: false });
    }

    /* ═══════════════════════════════════════
       CONTEXT MENU
       ═══════════════════════════════════════ */
    function initContextMenu() {
        const menu = document.getElementById('context-menu');

        // Right click on canvas components
        canvas.addEventListener('contextmenu', (e) => {
            const comp = e.target.closest('.canvas-component');
            if (!comp) return;

            e.preventDefault();
            const id = comp.dataset.compId;
            selectComponent(id);

            menu.classList.remove('hidden');
            menu.style.left = e.clientX + 'px';
            menu.style.top = e.clientY + 'px';

            // Adjust if off screen
            requestAnimationFrame(() => {
                const rect = menu.getBoundingClientRect();
                if (rect.right > window.innerWidth) menu.style.left = (e.clientX - rect.width) + 'px';
                if (rect.bottom > window.innerHeight) menu.style.top = (e.clientY - rect.height) + 'px';
            });
        });

        // Close on click elsewhere
        document.addEventListener('click', () => menu.classList.add('hidden'));
        document.addEventListener('contextmenu', (e) => {
            if (!e.target.closest('.canvas-component') && !e.target.closest('#context-menu')) {
                menu.classList.add('hidden');
            }
        });

        // Actions
        menu.querySelectorAll('.ctx-item').forEach(item => {
            item.addEventListener('click', () => {
                const action = item.dataset.action;
                if (!state.selected) return;

                switch (action) {
                    case 'duplicate':
                        duplicateComponent(state.selected);
                        break;
                    case 'delete':
                        removeComponent(state.selected);
                        break;
                    case 'move-up':
                        moveComponent(state.selected, -1);
                        break;
                    case 'move-down':
                        moveComponent(state.selected, 1);
                        break;
                    case 'copy-style':
                        copyStyle(state.selected);
                        break;
                    case 'paste-style':
                        pasteStyle(state.selected);
                        break;
                }
                menu.classList.add('hidden');
            });
        });
    }

    function moveComponent(id, direction) {
        const entry = state.components.find(c => c.id === id);
        if (!entry) return;
        const sibling = direction < 0 ? entry.element.previousElementSibling : entry.element.nextElementSibling;
        if (!sibling || !sibling.classList.contains('canvas-component')) return;

        if (direction < 0) {
            canvas.insertBefore(entry.element, sibling);
        } else {
            canvas.insertBefore(sibling, entry.element);
        }
        saveUndoState();
        schedulePreview();
        updateLayersPanel();
        toast(direction < 0 ? 'Moved up' : 'Moved down', 'info');
    }

    function copyStyle(id) {
        const entry = state.components.find(c => c.id === id);
        if (!entry) return;
        const inner = entry.element.querySelector('[data-id]') || entry.element.firstElementChild?.nextElementSibling || entry.element;
        state.copiedStyle = inner.style.cssText;
        toast('Style copied', 'info');
    }

    function pasteStyle(id) {
        if (!state.copiedStyle) { toast('No style copied', 'error'); return; }
        const entry = state.components.find(c => c.id === id);
        if (!entry) return;
        const inner = entry.element.querySelector('[data-id]') || entry.element.firstElementChild?.nextElementSibling || entry.element;
        inner.style.cssText = state.copiedStyle;
        schedulePreview();
        toast('Style pasted', 'success');
    }

    /* ═══════════════════════════════════════
       PANEL RESIZE
       ═══════════════════════════════════════ */
    function initPanelResize() {
        document.querySelectorAll('.resize-handle').forEach(handle => {
            let startX, startWidth;
            const targetId = handle.dataset.target;
            const panel = document.getElementById(targetId);

            handle.addEventListener('mousedown', (e) => {
                e.preventDefault();
                startX = e.clientX;
                startWidth = panel.offsetWidth;
                handle.classList.add('dragging');
                document.body.style.cursor = 'col-resize';
                document.body.style.userSelect = 'none';

                const onMove = (e) => {
                    const isRight = handle.classList.contains('resize-handle-right');
                    const delta = isRight ? e.clientX - startX : startX - e.clientX;
                    const newWidth = Math.max(180, Math.min(450, startWidth + delta));
                    panel.style.width = newWidth + 'px';
                };

                const onUp = () => {
                    handle.classList.remove('dragging');
                    document.body.style.cursor = '';
                    document.body.style.userSelect = '';
                    document.removeEventListener('mousemove', onMove);
                    document.removeEventListener('mouseup', onUp);
                };

                document.addEventListener('mousemove', onMove);
                document.addEventListener('mouseup', onUp);
            });
        });
    }

    /* ═══════════════════════════════════════
       AI CHAT OVERLAY
       ═══════════════════════════════════════ */
    function initAIChat() {
        const overlay = document.getElementById('ai-chat-overlay');
        const chatBody = document.getElementById('ai-chat-body');
        const messages = document.getElementById('ai-chat-messages');

        document.getElementById('btn-ai-chat').addEventListener('click', () => {
            overlay.classList.toggle('hidden');
            if (!overlay.classList.contains('hidden')) {
                promptInput.focus();
                updateApiKeyStatus();
            }
        });

        document.getElementById('btn-close-ai').addEventListener('click', () => {
            overlay.classList.add('hidden');
        });

        // API Key settings
        document.getElementById('btn-ai-settings').addEventListener('click', () => {
            openModal('apikey-modal');
            const input = document.getElementById('apikey-input');
            input.value = AIConfig.getApiKey();
            updateApiKeyStatus();
        });

        document.getElementById('btn-close-apikey').addEventListener('click', () => {
            closeModal('apikey-modal');
        });

        document.getElementById('btn-save-apikey').addEventListener('click', () => {
            const key = document.getElementById('apikey-input').value;
            AIConfig.setApiKey(key);
            updateApiKeyStatus();
            if (key) {
                toast('API key saved!', 'success');
            }
            closeModal('apikey-modal');
        });

        document.getElementById('btn-clear-apikey').addEventListener('click', () => {
            AIConfig.setApiKey('');
            document.getElementById('apikey-input').value = '';
            updateApiKeyStatus();
            toast('API key cleared', 'info');
        });

        // Quick prompt buttons
        document.querySelectorAll('.ai-quick-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                promptInput.value = btn.dataset.prompt;
                handleGenerate();
            });
        });
    }

    function updateApiKeyStatus() {
        const status = document.getElementById('apikey-status');
        if (!status) return;
        if (AIConfig.hasApiKey()) {
            status.innerHTML = '<span style="color:var(--success);"><i class="fas fa-check-circle"></i> API key is set</span>';
        } else {
            status.innerHTML = '<span style="color:var(--warning);"><i class="fas fa-exclamation-triangle"></i> No API key — using template fallback</span>';
        }
    }

    function addChatMessage(text, type) {
        const messages = document.getElementById('ai-chat-messages');
        if (!messages) return;

        // Remove any existing thinking messages
        if (type === 'thinking') {
            const prev = messages.querySelector('.ai-msg.thinking');
            if (prev) prev.remove();
        }

        const msg = document.createElement('div');
        msg.className = `ai-msg ${type}`;
        msg.textContent = text;
        messages.appendChild(msg);

        // Auto scroll
        const chatBody = document.getElementById('ai-chat-body');
        if (chatBody) {
            chatBody.scrollTop = chatBody.scrollHeight;
        }

        return msg;
    }

    function clearThinkingMessages() {
        const messages = document.getElementById('ai-chat-messages');
        if (!messages) return;
        messages.querySelectorAll('.ai-msg.thinking').forEach(m => m.remove());
    }

    /* ── Show/hide feedback bar after generation ── */
    function showFeedbackBar() {
        const bar = document.getElementById('ai-feedback-bar');
        if (bar) {
            bar.classList.remove('hidden');
            // Reset button states
            const btnGood = document.getElementById('btn-feedback-good');
            const btnBad = document.getElementById('btn-feedback-bad');
            if (btnGood) btnGood.classList.remove('active');
            if (btnBad) btnBad.classList.remove('active');
        }
    }

    /* ── Show learned features panel in chat ── */
    function showMemoryPanel() {
        if (typeof Reinforcement === 'undefined') return;
        const summary = Reinforcement.getMemorySummary();
        const stats = Reinforcement.getFeedbackStats();
        const messages = document.getElementById('ai-chat-messages');
        if (!messages) return;

        // Remove existing memory panel
        const existing = messages.querySelector('.ai-memory-panel');
        if (existing) { existing.remove(); return; }

        if (!summary) {
            addChatMessage('🧠 No learned preferences yet. Generate layouts and give feedback to train the system.', 'info');
            return;
        }

        let html = '<h4>🧠 Learned Features</h4>';
        for (const [domain, features] of Object.entries(summary)) {
            html += `<div class="ai-memory-domain">
                <div class="ai-memory-domain-name">${domain}</div>
                <div class="ai-memory-features">
                    ${features.map(f => `<span class="ai-memory-tag">${f.feature}<span class="score">${f.score}</span></span>`).join('')}
                </div>
            </div>`;
        }
        html += `<div style="font-size:10px;color:rgba(255,255,255,0.3);margin-top:8px;">Feedback: ${stats.positive} 👍 / ${stats.negative} 👎</div>`;

        const panel = document.createElement('div');
        panel.className = 'ai-memory-panel';
        panel.innerHTML = html;
        messages.appendChild(panel);

        const chatBody = document.getElementById('ai-chat-body');
        if (chatBody) chatBody.scrollTop = chatBody.scrollHeight;
    }

    /* ═══════════════════════════════════════
       COLLAPSIBLE SECTIONS (right panel)
       ═══════════════════════════════════════ */
    function initCollapsibleSections() {
        document.querySelectorAll('.prop-section-header[data-collapse]').forEach(header => {
            header.addEventListener('click', () => {
                const targetId = header.dataset.collapse;
                const body = document.getElementById(targetId);
                if (!body) return;
                const isCollapsed = body.classList.toggle('collapsed');
                header.classList.toggle('collapsed', isCollapsed);
            });
        });
    }

    /* ═══════════════════════════════════════
       LAYERS PANEL
       ═══════════════════════════════════════ */
    function updateLayersPanel() {
        const list = document.getElementById('layers-list');
        if (!list) return;

        if (state.components.length === 0) {
            list.innerHTML = `<div class="layer-empty"><i class="fas fa-layer-group"></i><p>No layers yet</p></div>`;
            return;
        }

        list.innerHTML = state.components.map(c => `
            <div class="layer-item ${c.id === state.selected ? 'selected' : ''}" data-layer-id="${c.id}">
                <i class="fas fa-${getTypeIcon(c.type)}"></i>
                <span class="layer-name">${c.type}</span>
                <i class="fas fa-eye layer-visibility" title="Toggle visibility"></i>
            </div>
        `).join('');

        list.querySelectorAll('.layer-item').forEach(item => {
            item.addEventListener('click', () => {
                selectComponent(item.dataset.layerId);
                updateLayersPanel();
            });
        });
    }

    function getTypeIcon(type) {
        const icons = {
            'text': 'font', 'heading': 'heading', 'button': 'square',
            'image': 'image', 'video': 'video', 'section': 'columns',
            'navbar': 'bars', 'card': 'id-card', 'form': 'envelope-open-text',
            'footer': 'shoe-prints', 'counter': 'plus-circle', 'modal': 'window-restore',
            'accordion': 'stream', 'tabs': 'folder', 'carousel': 'images',
            'map': 'map-marked-alt', 'chart': 'chart-bar',
            '3d-cube': 'cube', '3d-sphere': 'globe', '3d-card': 'credit-card',
            '3d-text': 'text-height', '3d-bg': 'star'
        };
        return icons[type] || 'cube';
    }

    /* ═══════════════════════════════════════
       SIDEBAR TEMPLATES
       ═══════════════════════════════════════ */
    function populateSidebarTemplates() {
        const grid = document.getElementById('sidebar-template-grid');
        if (!grid) return;
        const templates = Templates.getAll();
        grid.innerHTML = templates.map(t => `
            <div class="sidebar-template-card" data-template="${t.id}">
                <div class="template-thumb" style="background:linear-gradient(135deg, ${t.color}22, ${t.color}44);">
                    <span>${t.icon}</span>
                </div>
                <div class="template-info">
                    <h4>${t.name}</h4>
                    <p>${t.description}</p>
                </div>
            </div>
        `).join('');

        grid.querySelectorAll('.sidebar-template-card').forEach(card => {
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
                toast(`Loaded ${tmpl.name} template`, 'success');
                schedulePreview();
            });
        });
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
        canvas._sortable = Sortable.create(canvas, {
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
                updateLayersPanel();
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
            <div class="resize-corner nw" data-corner="nw"></div>
            <div class="resize-corner ne" data-corner="ne"></div>
            <div class="resize-corner sw" data-corner="sw"></div>
            <div class="resize-corner se" data-corner="se"></div>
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
        updateLayersPanel();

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
        autoSave();

        // Reinforcement: track component add
        if (typeof Reinforcement !== 'undefined') Reinforcement.trackAdd(comp.type);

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
            if (propImageUrlGroup) propImageUrlGroup.style.display = 'none';
            updateLayersPanel();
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
        
        // Content – find first real text node
        const textNode = inner.querySelector('p, h1, h2, h3, h4, h5, h6, span, a, button, label');
        propContent.value = (textNode ? textNode.textContent : inner.textContent)?.substring(0, 500).trim() || '';

        // Link
        const link = inner.querySelector('a');
        propLink.value = link ? link.getAttribute('href') : '';

        // Image URL – show/hide based on component type
        const isImageComp = entry.type === 'image' || entry.type === 'card';
        const imgEl = inner.querySelector('img');
        if (propImageUrlGroup && propImageUrl) {
            if (isImageComp || imgEl) {
                propImageUrlGroup.style.display = '';
                propImageUrl.value = imgEl ? imgEl.getAttribute('src') || '' : '';
            } else {
                propImageUrlGroup.style.display = 'none';
                propImageUrl.value = '';
            }
        }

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

        // Update color hex display
        const colorHexEls = document.querySelectorAll('.color-hex');
        if (colorHexEls[0]) colorHexEls[0].textContent = propColor.value.toUpperCase();
        if (colorHexEls[1]) colorHexEls[1].textContent = propBgcolor.value.toUpperCase();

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

        updateLayersPanel();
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

            // Update color hex display
            const colorHexEls = document.querySelectorAll('.color-hex');
            if (colorHexEls[0]) colorHexEls[0].textContent = propColor.value.toUpperCase();
            if (colorHexEls[1]) colorHexEls[1].textContent = propBgcolor.value.toUpperCase();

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
            autoSave();
        };

        // Bind all property inputs
        [propFontsize, propFontweight, propColor, propBgcolor, propPadding, propMargin, propRadius, propAnimation].forEach(el => {
            if (el) el.addEventListener('input', apply);
        });

        // Content editing
        propContent.addEventListener('input', () => {
            const entry = state.components.find(c => c.id === state.selected);
            if (!entry) return;
            const inner = entry.element.querySelector('[data-id]') || entry.element.firstElementChild?.nextElementSibling || entry.element;
            // Find first real text element
            const textNode = inner.querySelector('p, h1, h2, h3, h4, h5, h6, span, a, button, label');
            if (textNode) {
                textNode.textContent = propContent.value;
            } else {
                // Fallback: set directly on inner if it's a simple text element
                const tag = inner.tagName?.toLowerCase();
                if (['p','h1','h2','h3','h4','h5','h6','span','div'].includes(tag)) {
                    inner.textContent = propContent.value;
                }
            }
            schedulePreview();
            autoSave();
        });

        // Link
        propLink.addEventListener('input', () => {
            const entry = state.components.find(c => c.id === state.selected);
            if (!entry) return;
            const link = entry.element.querySelector('a');
            if (link) link.setAttribute('href', propLink.value);
            schedulePreview();
            autoSave();
        });

        // Image URL (debounced to avoid race conditions with per-keystroke events)
        if (propImageUrl) {
            let _imgUrlTimer = null;

            propImageUrl.addEventListener('input', () => {
                clearTimeout(_imgUrlTimer);
                _imgUrlTimer = setTimeout(() => {
                    const entry = state.components.find(c => c.id === state.selected);
                    if (!entry) return;
                    const img = entry.element.querySelector('img');
                    if (!img) return;

                    const raw = propImageUrl.value.trim();
                    if (!raw) return;
                    img.removeAttribute('crossorigin');
                    img.removeAttribute('crossOrigin');

                    const tryLoad = (src) => new Promise((resolve, reject) => {
                        const t = new Image();
                        t.onload = () => resolve(src);
                        t.onerror = reject;
                        t.src = src;
                    });

                    tryLoad(raw)
                        .catch(() => tryLoad(`https://wsrv.nl/?url=${encodeURIComponent(raw)}&output=webp`))
                        .catch(() => tryLoad(`https://images.weserv.nl/?url=${encodeURIComponent(raw)}`))
                        .catch(() => tryLoad(`https://corsproxy.io/?${encodeURIComponent(raw)}`))
                        .then(src => { img.src = src; schedulePreview(); })
                        .catch(() => {
                            img.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200'%3E%3Crect fill='%23222' width='400' height='200'/%3E%3Ctext fill='%23888' font-family='sans-serif' font-size='13' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3EPaste a direct image URL (.jpg .png .webp)%3C/text%3E%3C/svg%3E`;
                        });

                    autoSave();
                }, 500);
            });
        }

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

        // Reinforcement: track component removal
        if (typeof Reinforcement !== 'undefined') Reinforcement.trackRemove(entry.type);

        // Cleanup 3D
        const threeWrapper = entry.element.querySelector('.three-canvas-wrapper');
        if (threeWrapper) ThreeComponents.cleanup(threeWrapper);

        entry.element.remove();
        state.components.splice(idx, 1);

        if (state.selected === id) selectComponent(null);
        updateEmptyState();
        saveUndoState();
        schedulePreview();
        updateLayersPanel();
        toast('Component removed', 'info');
        autoSave();
    }

    /* ═══════════════════════════════════════
       OVERLAP MODE
       ═══════════════════════════════════════ */
    function toggleOverlapMode() {
        state.overlapMode = !state.overlapMode;
        const comps = canvas.querySelectorAll('.canvas-component');
        const toggleBtn = document.getElementById('btn-overlap-toggle');

        if (state.overlapMode) {
            // Snapshot current stacked offsets and switch to absolute
            canvas.style.position = 'relative';
            const offsets = [];
            comps.forEach(el => offsets.push(el.offsetTop));
            comps.forEach((el, i) => {
                el.style.position = 'absolute';
                el.style.top = offsets[i] + 'px';
                el.style.left = '0px';
                el.style.width = el.offsetWidth + 'px';
            });
            if (canvas._sortable) canvas._sortable.option('disabled', true);
            if (toggleBtn) toggleBtn.classList.add('active');
            toast('Overlap mode ON – drag freely', 'info');
        } else {
            // Revert to normal flow
            comps.forEach(el => {
                el.style.position = '';
                el.style.top = '';
                el.style.left = '';
                el.style.width = '';
                el.style.zIndex = '';
            });
            canvas.style.position = '';
            if (canvas._sortable) canvas._sortable.option('disabled', false);
            if (toggleBtn) toggleBtn.classList.remove('active');
            toast('Overlap mode OFF – normal flow', 'info');
        }
        saveUndoState();
        schedulePreview();
    }

    // Expose to inline onclick handlers
    window._builder = {
        duplicate: duplicateComponent,
        remove: removeComponent,
        toggleOverlapMode: toggleOverlapMode,
        addRawHTML: addRawHTMLToCanvas,
        addComponent: addComponentToCanvas,
        clearCanvas: clearCanvas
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
                // Resize canvas for device view
                canvas.classList.remove('canvas-desktop', 'canvas-tablet', 'canvas-mobile');
                canvas.classList.add(`canvas-${mode}`);
                Preview.setMode(mode);
            });
        });

        // Full preview
        document.getElementById('btn-preview').addEventListener('click', openFullPreview);

        // Export
        document.getElementById('btn-export').addEventListener('click', openExportModal);

        // Deploy
        document.getElementById('btn-deploy').addEventListener('click', openDeployModal);

        // Templates button removed from toolbar (now in sidebar rail)
        // But keep backward compatibility
        const btnTemplates = document.getElementById('btn-templates');
        if (btnTemplates) btnTemplates.addEventListener('click', openTemplateModal);

        // Reinforcement feedback buttons
        const btnGood = document.getElementById('btn-feedback-good');
        const btnBad = document.getElementById('btn-feedback-bad');
        const btnMemory = document.getElementById('btn-show-memory');
        if (btnGood) btnGood.addEventListener('click', () => {
            if (typeof Reinforcement !== 'undefined') {
                Reinforcement.handleFeedback(true);
                addChatMessage('👍 Thanks! I\'ll prioritize these sections next time.', 'success');
                btnGood.classList.add('active');
                btnBad.classList.remove('active');
            }
        });
        if (btnBad) btnBad.addEventListener('click', () => {
            if (typeof Reinforcement !== 'undefined') {
                Reinforcement.handleFeedback(false);
                addChatMessage('👎 Got it. I\'ll adjust the layout priorities.', 'info');
                btnBad.classList.add('active');
                btnGood.classList.remove('active');
            }
        });
        if (btnMemory) btnMemory.addEventListener('click', showMemoryPanel);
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

        // Show user message in chat
        addChatMessage(prompt, 'user');
        promptInput.value = '';

        // If no API key, fall back to template system
        if (!AIConfig.hasApiKey()) {
            addChatMessage('No API key set — using template mode. Add a key via ⚙️ for AI generation.', 'info');
            const result = Templates.generateFromPrompt(prompt);
            if (!result) {
                addChatMessage('Could not understand the prompt. Try describing a website type.', 'error');
                return;
            }

            if (result.theme === 'light') {
                state.theme = 'light';
                document.documentElement.dataset.theme = 'light';
            }

            clearCanvas();
            result.components.forEach(comp => {
                if (comp.override) {
                    addRawHTMLToCanvas(comp.override, comp.type);
                } else {
                    addComponentToCanvas(comp.type, undefined, comp.opts || {});
                }
            });
            result.extra.forEach(type => {
                if (!result.components.some(c => c.type === type)) {
                    addComponentToCanvas(type);
                }
            });

            addChatMessage(`✅ Generated ${result.template} template layout!`, 'success');
            schedulePreview();
            showFeedbackBar();
            return;
        }

        // LLM-powered generation
        const generateBtn = document.getElementById('btn-generate');
        generateBtn.disabled = true;
        promptInput.disabled = true;

        AIEngine.generateWebsite(prompt, (statusMsg, statusType) => {
            if (statusType === 'thinking') {
                addChatMessage(statusMsg, 'thinking');
            } else {
                clearThinkingMessages();
                addChatMessage(statusMsg, statusType);
            }
        }).then(result => {
            clearThinkingMessages();

            // Clear canvas and render
            clearCanvas();

            result.components.forEach(comp => {
                if (comp.method === 'raw') {
                    addRawHTMLToCanvas(comp.html, comp.type);
                } else if (comp.method === 'component') {
                    addComponentToCanvas(comp.type, undefined, comp.opts || {});
                }
            });

            addChatMessage(`✅ Generated ${result.components.length} sections for ${result.domainName}!`, 'success');

            // Reinforcement: record generation context
            if (typeof Reinforcement !== 'undefined') {
                const sectionTypes = result.components.map(c => c.type || 'section');
                Reinforcement.recordGeneration(result.domain, sectionTypes);
            }

            schedulePreview();
            showFeedbackBar();
            toast(`AI generated ${result.components.length} sections!`, 'success');
            autoSave();

        }).catch(err => {
            clearThinkingMessages();
            addChatMessage(`❌ ${err.message}`, 'error');
            toast('AI generation failed', 'error');
        }).finally(() => {
            generateBtn.disabled = false;
            promptInput.disabled = false;
            promptInput.focus();
        });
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
            <div class="resize-corner nw" data-corner="nw"></div>
            <div class="resize-corner ne" data-corner="ne"></div>
            <div class="resize-corner sw" data-corner="sw"></div>
            <div class="resize-corner se" data-corner="se"></div>
            ${html}
        `;

        wrapper.addEventListener('click', (e) => {
            e.stopPropagation();
            selectComponent(id);
        });

        canvas.appendChild(wrapper);
        state.components.push({ id, type: type || 'section', element: wrapper, data: null });
        updateEmptyState();
        updateLayersPanel();
    }

    function clearCanvas() {
        // Cleanup 3D
        state.components.forEach(c => {
            const tw = c.element.querySelector('.three-canvas-wrapper');
            if (tw) ThreeComponents.cleanup(tw);
        });
        canvas.innerHTML = `<div id="canvas-empty-state"><i class="fas fa-plus-circle"></i><h3>Drag components here</h3><p>or use the AI prompt to generate a layout</p></div>`;
        canvasEmptyState = document.getElementById('canvas-empty-state');
        state.components = [];
        selectComponent(null);
        updateLayersPanel();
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
            const pg = state.pages.find(p => p.id === state.currentPageId);
            const pageTitle = pg ? pg.name + ' | ' + state.project.name : state.project.name;
            Export.downloadHTML(canvas, state.theme, pageTitle);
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
            const pg = state.pages.find(p => p.id === state.currentPageId);
            const pageTitle = pg ? pg.name + ' | ' + state.project.name : state.project.name;
            Export.downloadAll(canvas, state.theme, pageTitle);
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
        // Show preview with page-specific title
        const pg = state.pages.find(p => p.id === state.currentPageId);
        const pageTitle = pg ? pg.name + ' | ' + state.project.name : state.project.name;
        const code = Export.generateHTML(canvas, state.theme, pageTitle);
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
            const files = Deploy.generateFiles(canvas, state.theme, state.project.name);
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
            const files = Deploy.generateFiles(canvas, state.theme, state.project.name);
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
            // Inject resize corners if missing (for components loaded from saved HTML)
            if (!el.querySelector('.resize-corner')) {
                const corners = ['nw','ne','sw','se'];
                corners.forEach(c => {
                    const div = document.createElement('div');
                    div.className = `resize-corner ${c}`;
                    div.dataset.corner = c;
                    el.appendChild(div);
                });
            }
            state.components.push({ id, type, element: el, data: null });
        });
        canvasEmptyState = document.getElementById('canvas-empty-state');
        updateEmptyState();
        selectComponent(null);
        updateLayersPanel();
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
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.contentEditable === 'true') return;

            if (e.ctrlKey && e.key === 'z') { e.preventDefault(); undo(); }
            if (e.ctrlKey && e.key === 'y') { e.preventDefault(); redo(); }
            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (state.selected) { e.preventDefault(); removeComponent(state.selected); }
            }
            if (e.key === 'Escape') {
                selectComponent(null);
                document.querySelectorAll('.modal-overlay').forEach(m => m.classList.add('hidden'));
                document.getElementById('ai-chat-overlay').classList.add('hidden');
                document.getElementById('context-menu').classList.add('hidden');
            }
            if (e.ctrlKey && e.key === 'd') {
                e.preventDefault();
                if (state.selected) duplicateComponent(state.selected);
            }
            // Tool shortcuts
            if (e.key === 'v' || e.key === 'V') setActiveTool('select');
            if (e.key === 'h' || e.key === 'H') setActiveTool('move');
            if (e.key === 't' || e.key === 'T') { addComponentToCanvas('text'); }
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
            el.style.transform = 'translateX(40px)';
            el.style.transition = 'all 0.2s ease';
            setTimeout(() => el.remove(), 200);
        }, 3000);
    }

    // Save initial state
    setTimeout(() => saveUndoState(), 100);

    /* ═══════════════════════════════════════
       PAGE MANAGER
       ═══════════════════════════════════════ */
    function initPageManager() {
        // Create initial Home page
        const homePageId = 'page-home';
        state.pages = [{ id: homePageId, name: 'Page 1', components: [], canvasHTML: canvas.innerHTML }];
        state.currentPageId = homePageId;
        state.pageCounter = 1;

        // Bind the "+" button in Pages panel header
        const pagesHeader = document.querySelector('#panel-pages .sidebar-panel-header');
        if (pagesHeader) {
            const addBtn = pagesHeader.querySelector('.sidebar-action-btn');
            if (addBtn) {
                addBtn.addEventListener('click', addPage);
            }
        }

        renderPagesPanel();
    }

    function addPage() {
        // Save current page state first
        saveCurrentPageState();

        state.pageCounter++;
        const pageId = `page-${Date.now()}`;
        const newPage = {
            id: pageId,
            name: `Page ${state.pageCounter}`,
            components: [],
            canvasHTML: `<div id="canvas-empty-state"><i class="fas fa-plus-circle"></i><h3>Drag components here</h3><p>or use the AI prompt to generate a layout</p></div>`
        };

        state.pages.push(newPage);
        switchPage(pageId);
        toast(`Created ${newPage.name}`, 'success');
        autoSave();
    }

    function saveCurrentPageState() {
        const page = state.pages.find(p => p.id === state.currentPageId);
        if (page) {
            page.canvasHTML = canvas.innerHTML;
            page.components = state.components.map(c => ({
                id: c.id,
                type: c.type
            }));
        }
    }

    function switchPage(pageId) {
        if (pageId === state.currentPageId) return;

        // Save current page
        saveCurrentPageState();

        // Load target page
        const page = state.pages.find(p => p.id === pageId);
        if (!page) return;

        state.currentPageId = pageId;
        canvas.innerHTML = page.canvasHTML || '';
        rebindCanvasComponents();
        renderPagesPanel();
        updateEmptyState();
        schedulePreview();
        document.title = page.name + ' – Ease It Builder';
        autoSave();
    }

    function renderPagesPanel() {
        const panelBody = document.querySelector('#panel-pages .sidebar-panel-body');
        if (!panelBody) return;

        panelBody.innerHTML = state.pages.map(p => `
            <div class="page-item ${p.id === state.currentPageId ? 'active' : ''}" data-page-id="${p.id}">
                <i class="fas fa-file"></i>
                <span class="page-name" title="Double-click to rename">${p.name}</span>
                ${state.pages.length > 1 ? `<button class="page-delete-btn" data-del-page="${p.id}" title="Delete page"><i class="fas fa-trash"></i></button>` : ''}
            </div>
        `).join('');

        // Click to switch page
        panelBody.querySelectorAll('.page-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.page-delete-btn')) return;
                switchPage(item.dataset.pageId);
            });

            // Double-click to rename
            const nameEl = item.querySelector('.page-name');
            if (nameEl) {
                nameEl.addEventListener('dblclick', (e) => {
                    e.stopPropagation();
                    const page = state.pages.find(p => p.id === item.dataset.pageId);
                    if (!page) return;
                    const newName = prompt('Rename page:', page.name);
                    if (newName && newName.trim()) {
                        page.name = newName.trim();
                        if (page.id === state.currentPageId) {
                            document.title = page.name + ' – Ease It Builder';
                        }
                        renderPagesPanel();
                        autoSave();
                    }
                });
            }
        });

         // Delete page buttons
        panelBody.querySelectorAll('.page-delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const pageId = btn.dataset.delPage;
                if (state.pages.length <= 1) { toast('Cannot delete the last page', 'error'); return; }
                if (!confirm('Delete this page?')) return;

                const idx = state.pages.findIndex(p => p.id === pageId);
                if (idx === -1) return;
                state.pages.splice(idx, 1);

                // Renumber pages sequentially
                renumberPages();

                // If deleting current page, switch to first
                if (pageId === state.currentPageId) {
                    state.currentPageId = null;
                    switchPage(state.pages[0].id);
                }
                renderPagesPanel();
                toast('Page deleted', 'info');
                autoSave();
            });
        });
    }

    function renumberPages() {
        state.pages.forEach((p, i) => {
            // Only rename pages that have auto-generated names ("Page N")
            if (/^Page\s+\d+$/i.test(p.name)) {
                p.name = 'Page ' + (i + 1);
            }
        });
        state.pageCounter = state.pages.length;
    }

    /* ═══════════════════════════════════════
       ASSET UPLOAD
       ═══════════════════════════════════════ */
    function initAssetUpload() {
        const fileInput = document.getElementById('asset-file-input');
        if (!fileInput) return;

        // Bind the upload button in assets panel
        const assetsHeader = document.querySelector('#panel-assets .sidebar-panel-header');
        if (assetsHeader) {
            const uploadBtn = assetsHeader.querySelector('.sidebar-action-btn');
            if (uploadBtn) {
                uploadBtn.addEventListener('click', () => fileInput.click());
            }
        }

        // Handle file selection
        fileInput.addEventListener('change', (e) => {
            const files = Array.from(e.target.files);
            files.forEach(file => {
                const url = URL.createObjectURL(file);
                const assetId = `asset-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
                state.assets.push({
                    id: assetId,
                    name: file.name,
                    url: url,
                    type: file.type.startsWith('image') ? 'image' : 'video',
                    file: file
                });
            });
            renderAssetsPanel();
            toast(`Uploaded ${files.length} file(s)`, 'success');
            fileInput.value = ''; // reset
            autoSave();
        });

        // Also make the empty state clickable
        const panelBody = document.querySelector('#panel-assets .sidebar-panel-body');
        if (panelBody) {
            panelBody.addEventListener('click', (e) => {
                if (e.target.closest('.asset-thumb')) return; // don't trigger on asset items
                if (state.assets.length === 0) {
                    fileInput.click();
                }
            });
        }

        renderAssetsPanel();
    }

    function renderAssetsPanel() {
        const panelBody = document.querySelector('#panel-assets .sidebar-panel-body');
        if (!panelBody) return;

        if (state.assets.length === 0) {
            panelBody.innerHTML = `<div class="layer-empty" style="cursor:pointer">
                <i class="fas fa-cloud-upload-alt"></i>
                <p>Drag files here or click upload</p>
            </div>`;
            return;
        }

        panelBody.innerHTML = `<div class="asset-grid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;padding:8px;">
            ${state.assets.map(asset => `
                <div class="asset-thumb" draggable="true" data-asset-id="${asset.id}" data-asset-url="${asset.url}" data-asset-type="${asset.type}" 
                     style="position:relative;border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,0.08);cursor:grab;aspect-ratio:1;background:#1a1a2e;">
                    ${asset.type === 'image' 
                        ? `<img src="${asset.url}" alt="${asset.name}" style="width:100%;height:100%;object-fit:cover;display:block;">` 
                        : `<div style="display:flex;align-items:center;justify-content:center;height:100%;"><i class="fas fa-video" style="font-size:24px;opacity:0.5;"></i></div>`
                    }
                    <div style="position:absolute;bottom:0;left:0;right:0;padding:4px 6px;background:rgba(0,0,0,0.7);font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#ccc;">${asset.name}</div>
                    <button class="asset-delete-btn" data-del-asset="${asset.id}" style="position:absolute;top:4px;right:4px;width:20px;height:20px;border-radius:50%;border:none;background:rgba(0,0,0,0.6);color:#ff5c7c;font-size:10px;cursor:pointer;display:flex;align-items:center;justify-content:center;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `).join('')}
        </div>`;

        // Enable drag from assets to canvas
        panelBody.querySelectorAll('.asset-thumb[draggable]').forEach(thumb => {
            thumb.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', JSON.stringify({
                    type: 'asset',
                    assetId: thumb.dataset.assetId,
                    url: thumb.dataset.assetUrl,
                    assetType: thumb.dataset.assetType
                }));
                e.dataTransfer.effectAllowed = 'copy';
            });
        });

        // Delete buttons
        panelBody.querySelectorAll('.asset-delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const assetId = btn.dataset.delAsset;
                const idx = state.assets.findIndex(a => a.id === assetId);
                if (idx !== -1) {
                    URL.revokeObjectURL(state.assets[idx].url);
                    state.assets.splice(idx, 1);
                    renderAssetsPanel();
                    toast('Asset removed', 'info');
                    autoSave();
                }
            });
        });
    }

    /* ═══════════════════════════════════════
       MOVE TOOL (drag components on canvas)
       ═══════════════════════════════════════ */
    function initMoveTool() {
        let isDragging = false;
        let dragTarget = null;
        let startX = 0, startY = 0;
        let origLeft = 0, origTop = 0;

        canvas.addEventListener('mousedown', (e) => {
            if (state.activeTool !== 'move') return;
            const comp = e.target.closest('.canvas-component');
            if (!comp) return;

            e.preventDefault();
            isDragging = true;
            dragTarget = comp;
            selectComponent(comp.dataset.compId);

            const rect = comp.getBoundingClientRect();
            startX = e.clientX;
            startY = e.clientY;

            // Ensure position relative
            if (!comp.style.position || comp.style.position === 'static') {
                comp.style.position = 'relative';
            }
            origLeft = parseInt(comp.style.left) || 0;
            origTop = parseInt(comp.style.top) || 0;

            // Rise above all siblings
            let maxZ = 0;
            canvas.querySelectorAll('.canvas-component').forEach(sib => {
                const z = parseInt(sib.style.zIndex) || 0;
                if (z > maxZ) maxZ = z;
            });
            comp.style.zIndex = String(maxZ + 1);
            comp.style.cursor = 'grabbing';
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging || !dragTarget) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            dragTarget.style.left = (origLeft + dx) + 'px';
            dragTarget.style.top = (origTop + dy) + 'px';
        });

        document.addEventListener('mouseup', () => {
            if (!isDragging || !dragTarget) return;
            isDragging = false;
            // Keep zIndex so element stays on top
            dragTarget.style.cursor = '';
            dragTarget = null;
            saveUndoState();
            schedulePreview();
        });

        // Also handle drop from assets panel onto canvas
        canvas.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
        });

        canvas.addEventListener('drop', (e) => {
            e.preventDefault();

            // 1. Internal asset drop (JSON payload)
            let handled = false;
            try {
                const data = JSON.parse(e.dataTransfer.getData('text/plain'));
                if (data.type === 'asset') {
                    if (data.assetType === 'image') {
                        addComponentToCanvas('image', undefined, { src: data.url });
                    } else if (data.assetType === 'video') {
                        addComponentToCanvas('video', undefined, { src: data.url });
                    }
                    handled = true;
                }
            } catch (err) {
                // Not an asset drop, continue to external checks
            }

            if (!handled) {
                // Helper: check if URL looks like an image from known CDN domains
                const isImageUrl = (u) => {
                    if (/\.(png|jpe?g|gif|webp|svg|bmp|ico)(\?.*)?$/i.test(u)) return true;
                    if (/pinimg|googleusercontent|cloudfront|fbcdn|cdninstagram/i.test(u)) return true;
                    return false;
                };
                // Helper: wrap URL through wsrv.nl proxy for reliable loading
                const proxyUrl = (u) => 'https://wsrv.nl/?url=' + encodeURIComponent(u) + '&output=webp';

                // 2. External image URL via text/uri-list
                const uriList = e.dataTransfer.getData('text/uri-list');
                if (uriList) {
                    const url = uriList.split('\n').find(u => u && !u.startsWith('#'));
                    if (url && isImageUrl(url)) {
                        addComponentToCanvas('image', undefined, { src: proxyUrl(url.trim()) });
                        handled = true;
                    }
                }

                // 3. External image from text/html (e.g. dragging an <img> from Pinterest/any page)
                if (!handled) {
                    const html = e.dataTransfer.getData('text/html');
                    if (html) {
                        const m = html.match(/<img[^>]+src=["']([^"']+)["']/i);
                        if (m && m[1]) {
                            addComponentToCanvas('image', undefined, { src: proxyUrl(m[1]) });
                            handled = true;
                        }
                    }
                }

                // 4. Local file drop
                if (!handled && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    const file = e.dataTransfer.files[0];
                    if (file.type.startsWith('image/')) {
                        const blobUrl = URL.createObjectURL(file);
                        addComponentToCanvas('image', undefined, { src: blobUrl });
                        handled = true;
                    } else if (file.type.startsWith('video/')) {
                        const blobUrl = URL.createObjectURL(file);
                        addComponentToCanvas('video', undefined, { src: blobUrl });
                        handled = true;
                    }
                }
            }
        });
    }

    /* ═══════════════════════════════════════
       COMPONENT RESIZE (corner handles)
       ═══════════════════════════════════════ */
    function initComponentResize() {
        let active = false, corner = null, target = null;
        let startX, startY, startW, startH, startLeft, startTop;

        canvas.addEventListener('mousedown', (e) => {
            const handle = e.target.closest('.resize-corner');
            if (!handle) return;
            e.preventDefault();
            e.stopPropagation();
            active = true;
            corner = handle.dataset.corner;
            target = handle.closest('.canvas-component');
            startX = e.clientX;
            startY = e.clientY;
            startW = target.offsetWidth;
            startH = target.offsetHeight;
            startLeft = parseInt(target.style.left) || 0;
            startTop  = parseInt(target.style.top)  || 0;
            document.body.style.userSelect = 'none';
            document.body.style.cursor = corner + '-resize';
        });

        document.addEventListener('mousemove', (e) => {
            if (!active || !target) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            if (corner === 'se') {
                target.style.width  = Math.max(60, startW + dx) + 'px';
                target.style.height = Math.max(40, startH + dy) + 'px';
            } else if (corner === 'sw') {
                const w = Math.max(60, startW - dx);
                target.style.width  = w + 'px';
                target.style.left   = (startLeft + (startW - w)) + 'px';
                target.style.height = Math.max(40, startH + dy) + 'px';
            } else if (corner === 'ne') {
                target.style.width  = Math.max(60, startW + dx) + 'px';
                const h = Math.max(40, startH - dy);
                target.style.height = h + 'px';
                target.style.top    = (startTop + (startH - h)) + 'px';
            } else if (corner === 'nw') {
                const w = Math.max(60, startW - dx);
                const h = Math.max(40, startH - dy);
                target.style.width  = w + 'px';
                target.style.height = h + 'px';
                target.style.left   = (startLeft + (startW - w)) + 'px';
                target.style.top    = (startTop  + (startH - h)) + 'px';
            }

            const img = target.querySelector('img');
            if (img) {
                img.style.width = '100%';
                img.style.height = '100%';
                img.style.objectFit = 'cover';
                img.style.display = 'block';
            }

            const txt = target.querySelector('p,h1,h2,h3,h4,[contenteditable]');
            if (txt) { txt.style.width = '100%'; }

            schedulePreview();
        });

        document.addEventListener('mouseup', () => {
            if (!active) return;
            active = false;
            corner = null;
            target = null;
            document.body.style.userSelect = '';
            document.body.style.cursor = '';
            saveUndoState();
            schedulePreview();
        });
    }

    /* ═══════════════════════════════════════
       TEXT EDITING (inline contenteditable)
       ═══════════════════════════════════════ */
    function initTextEditing() {
        canvas.addEventListener('dblclick', (e) => {
            const comp = e.target.closest('.canvas-component');
            if (!comp) return;

            // Allow editing on ANY component with text (including templates)
            // Find the closest editable text element near the click target
            let inner = e.target.closest('p, h1, h2, h3, h4, h5, h6, span, a, button, label, td, th, li');
            // If click was on a wrapper, find the first text element inside
            if (!inner || !comp.contains(inner)) {
                inner = comp.querySelector('p, h1, h2, h3, h4, h5, h6, span:not(.comp-tool-btn i)') 
                     || comp.querySelector('[data-id]');
            }
            if (!inner) return;
            // Don't edit toolbar buttons
            if (inner.closest('.component-toolbar')) return;

            // Make it editable
            inner.contentEditable = 'true';
            inner.focus();
            inner.style.outline = '2px solid rgba(108,92,231,0.5)';
            inner.style.borderRadius = '4px';

            // Select all text
            const range = document.createRange();
            range.selectNodeContents(inner);
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);

            // On blur, finalize
            const onBlur = () => {
                inner.contentEditable = 'false';
                inner.style.outline = '';
                inner.style.borderRadius = '';

                // Sync to properties panel if this is the selected component
                if (state.selected === comp.dataset.compId && propContent) {
                    propContent.value = inner.textContent.substring(0, 500).trim();
                }
                schedulePreview();
                saveUndoState();
                autoSave();
                inner.removeEventListener('blur', onBlur);
            };

            inner.addEventListener('blur', onBlur);

            // Prevent canvas click from deselecting
            e.stopPropagation();
        });
    }

    /* ═══════════════════════════════════════
       PROJECT NAME / SAVE / LOAD
       ═══════════════════════════════════════ */
    function initProjectName() {
        const nameEl = document.querySelector('.project-name');
        if (!nameEl) return;

        nameEl.addEventListener('blur', () => {
            const newName = nameEl.textContent.trim();
            if (newName) {
                state.project.name = newName;
                // Sync title to document title
                document.title = newName + ' – Ease It Builder';
                // Update preview
                schedulePreview();
                autoSave();
            }
        });

        nameEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                nameEl.blur();
            }
        });
    }

    function saveProject() {
        saveCurrentPageState();

        const projectData = {
            name: state.project.name,
            theme: state.theme,
            pages: state.pages.map(p => ({
                id: p.id,
                name: p.name,
                canvasHTML: p.canvasHTML,
                componentTypes: (p.components || []).map(c => ({ id: c.id, type: c.type }))
            })),
            currentPageId: state.currentPageId,
            pageCounter: state.pageCounter,
            // Assets can't be serialized (blob URLs), save metadata only
            assetCount: state.assets.length
        };

        try {
            localStorage.setItem('easeit-project', JSON.stringify(projectData));
        } catch (e) {
            console.warn('Could not save to localStorage:', e);
        }
    }

    function loadProject() {
        try {
            const saved = localStorage.getItem('easeit-project');
            if (!saved) return;

            const data = JSON.parse(saved);
            if (!data || !data.pages || data.pages.length === 0) return;

            // Restore project name
            state.project.name = data.name || 'Untitled Project';
            const nameEl = document.querySelector('.project-name');
            if (nameEl) nameEl.textContent = state.project.name;
            document.title = state.project.name + ' – Ease It Builder';

            // Restore theme
            if (data.theme) {
                state.theme = data.theme;
                document.documentElement.dataset.theme = state.theme;
                const icon = document.querySelector('#btn-theme-toggle i');
                if (icon) icon.className = state.theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
            }

            // Restore page counter
            if (data.pageCounter) {
                state.pageCounter = data.pageCounter;
            } else {
                // Derive from existing page names if no counter saved
                let maxNum = 0;
                data.pages.forEach(p => {
                    const m = p.name.match(/Page\s+(\d+)/i);
                    if (m) maxNum = Math.max(maxNum, parseInt(m[1]));
                });
                state.pageCounter = maxNum || data.pages.length;
            }

            // Restore pages
            state.pages = data.pages.map(p => ({
                id: p.id,
                name: p.name,
                components: p.componentTypes || [],
                canvasHTML: p.canvasHTML || ''
            }));

            // Load current page
            const targetPageId = data.currentPageId || state.pages[0].id;
            state.currentPageId = targetPageId;
            const page = state.pages.find(p => p.id === targetPageId);
            if (page && page.canvasHTML) {
                canvas.innerHTML = page.canvasHTML;
                rebindCanvasComponents();
            }

            renderPagesPanel();
            updateEmptyState();
            schedulePreview();
            toast('Project restored', 'info');
        } catch (e) {
            console.warn('Could not load project:', e);
        }
    }

    let _autoSaveTimeout = null;
    function autoSave() {
        clearTimeout(_autoSaveTimeout);
        _autoSaveTimeout = setTimeout(() => saveProject(), 500);
    }

})();
