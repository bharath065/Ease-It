# Ease It

**AI-Powered Drag & Drop Website Builder**

Ease It is a browser-based website builder that combines a visual drag-and-drop interface with AI-driven content generation. Instead of starting from blank templates, you describe what you need in plain English — and the system designs a complete, section-by-section website with realistic content, proper layout, and domain-specific structure.

The idea came from a simple frustration: most no-code builders either give you generic templates that need hours of customization, or AI tools that produce vague, placeholder-heavy output. Ease It sits in the middle — it understands *what kind* of website you're building (hospital, restaurant, portfolio, e-commerce, etc.), applies domain-specific knowledge, and generates production-quality sections with real content. And it learns from your edits over time.

---

## Key Features

### Visual Drag-and-Drop Builder
The canvas supports full drag-and-drop interaction for rearranging sections, adding new components from the sidebar, and reorganizing your layout visually. Components snap into place and can be reordered freely. Built on top of SortableJS for smooth, native-feeling interactions.

### AI Prompt-Based Generation
Type a natural language prompt — something like *"create a website for a dental clinic in downtown Chicago"* — and the system handles the rest. It detects the domain, plans sections, constructs an expert prompt, calls the LLM, and maps the response into renderable components on the canvas.

### Domain-Based Expert System
The AI doesn't generate websites blindly. It first classifies your prompt into one of 10 supported domains (hospital, portfolio, e-commerce, restaurant, education, company, dashboard, blog, landing page, or general). Each domain has its own section plan, content knowledge base, and generation rules. A hospital site gets services, doctors, and FAQ sections. A restaurant gets menus, hours, and reservation info. The output is always contextually aware.

### Dynamic Component Rendering
Generated sections aren't static HTML blobs. They're mapped to structured component types (navbar, hero, stats, FAQ accordion, pricing table, etc.) and rendered dynamically on the canvas. Each component is individually editable — change text inline, adjust styles, delete or duplicate sections.

### Realistic Content Generation
No lorem ipsum. No "Service 1", "Doctor A", or placeholder prices. The prompt builder injects real reference data — actual doctor names, menu items with prices, course listings, product descriptions — into the LLM prompt. The AI uses this as grounding material to produce content that reads like a real website.

### Reinforcement-Based Active Feature Learning
The system tracks how you interact with generated websites. If you keep removing the FAQ section from restaurant sites, it learns to deprioritize it. If you always add a stats section to portfolios, it boosts that in future generations. This learning is per-domain and persists across sessions via localStorage.

### Preview, Export, and Deployment
- **Preview**: Opens a full-screen, isolated preview of your website as it would appear to visitors.
- **Export**: Generates clean, standalone HTML/CSS/JS files — no framework dependencies, no build step required.
- **Deploy**: One-click local deployment to an Express-powered server. Your site goes live instantly at `localhost:3456/site/`.

### Multi-Device Support
The builder interface is responsive. Generated websites use fluid grid layouts with `auto-fill` and `minmax` patterns, so they adapt across screen sizes without additional configuration.

---

## What Makes It Different

There are plenty of AI website generators out there. Here's what Ease It does differently:

**Domain-aware generation, not generic templates.** Most AI builders take your prompt and produce a one-size-fits-all layout. Ease It maintains a structured knowledge base per domain — it knows that a hospital website needs a doctors section with specialties and experience, that a restaurant needs a categorized menu with prices, that an e-commerce site needs product cards with pricing. The LLM receives this domain-specific context, producing output that actually makes sense for the use case.

**Realistic content out of the box.** The prompt builder includes curated reference data (real names, real prices, real descriptions, real statistics) for each domain. This grounds the LLM and prevents the generic filler content that plagues most AI generators.

**Reinforcement learning from user behavior.** Every time you add, remove, edit, or give feedback on sections, the system updates a per-domain feature memory. High-scoring features get injected into future prompts as priority instructions. The more you use it, the better it gets at predicting what you want.

**Adaptive feature memory per domain.** The reinforcement system doesn't just learn globally — it maintains separate preference profiles per domain. Your portfolio preferences don't bleed into your restaurant preferences.

**Multi-model LLM access via OpenRouter.** Instead of being locked to a single AI provider, Ease It routes through OpenRouter's unified API. This provides access to GPT-3.5 Turbo, GPT-4, Claude, Mistral, and dozens of other models through a single integration point. Swap models by changing one line in `config.js`.

---

## How It Works

The generation pipeline follows a clear, sequential flow:

```
User Prompt
    │
    ▼
Domain Detection ── keyword scoring across 10 domain categories
    │
    ▼
Section Planning ── domain-specific section sequence + reinforcement boosts
    │
    ▼
Expert Prompt Construction ── system prompt with domain knowledge + user preferences
    │
    ▼
LLM Call ── OpenRouter API (model-agnostic)
    │
    ▼
JSON Response Parsing ── extracts structured section data from LLM output
    │
    ▼
Section → Component Mapping ── converts JSON sections to renderable canvas components
    │
    ▼
Canvas Rendering ── components appear on the drag-and-drop canvas
    │
    ▼
User Edits ── add, remove, reorder, edit text, give feedback
    │
    ▼
Reinforcement Learning ── updates per-domain feature memory
    │
    ▼
Improved Future Output ── next generation reflects learned preferences
```

Each step is handled by a dedicated module, keeping the codebase modular and each concern isolated.

---

## Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Frontend** | HTML, CSS, JavaScript (vanilla) | No framework overhead. The builder needs direct DOM manipulation for drag-and-drop, inline editing, and dynamic component rendering. React or Vue would add abstraction layers that get in the way of the low-level control this project requires. |
| **Backend** | Node.js + Express | Lightweight server for static file serving, local deployment endpoint, and asset handling. Express keeps the backend minimal — just a deploy endpoint and static file serving. |
| **AI** | OpenRouter API | Model-agnostic access to 100+ LLMs through a single API. Avoids vendor lock-in with OpenAI. You can switch between GPT-3.5 Turbo, GPT-4, Claude, Mistral, or any other supported model without changing any code beyond the model identifier. |
| **Drag & Drop** | SortableJS | Battle-tested drag-and-drop library. Handles reordering, nested containers, and touch support out of the box. |
| **Charts** | Chart.js | Used for rendering data visualizations in dashboard-type components. Clean API, good defaults, responsive by default. |
| **3D** | Three.js | Powers 3D interactive components — animated backgrounds, 3D product viewers, and decorative elements. |

---

## AI System Architecture

The AI pipeline is split across five modules, each handling a distinct responsibility:

### Domain Detector (`domain-detector.js`)
Takes the user's natural language prompt and scores it against keyword sets for 10 supported domains. Uses weighted keyword matching — multi-word keywords like "online learning" score higher than single-word matches to prefer specific over generic matches. Returns the detected domain, a confidence score, and a display icon.

**Supported domains:** Hospital, Portfolio, Dashboard, E-Commerce, Blog, Landing Page, Company, Education, Restaurant, General.

### Section Planner (`ai-engine.js`)
Each domain has a predefined section sequence — for example, a hospital site plans: navbar → hero → services → doctors → about → stats → testimonials → FAQ → contact → footer. The planner also checks the reinforcement memory: if the user has historically valued certain section types for this domain, those get injected into the plan (inserted before the footer).

### Expert Prompt Builder (`prompt-builder.js`)
Constructs a two-part prompt (system + user message) tailored to the detected domain. The system prompt establishes the AI's role as a professional web designer, sets strict design rules (dark theme, specific color palette, no placeholder images, inline styles only), and injects the full domain knowledge base. The user prompt specifies the exact sections to generate, with domain-specific content instructions.

If reinforcement data exists, preference boosts are appended — e.g., *"The user has shown strong preference for these section types in hospital websites: services (priority: 8), stats (priority: 6)."*

### LLM Client (`llm-client.js`)
Handles the API call to OpenRouter. Sends the constructed prompt, receives the response, and parses the JSON output. Includes fallback parsing for responses wrapped in markdown code fences or mixed with explanatory text — a common issue with LLM responses.

### Section Mapper (`section-mapper.js`)
Converts the raw JSON sections from the LLM into canvas-compatible component objects. Maps each section's `type` field to the appropriate component renderer and normalizes the HTML content for the builder's rendering pipeline.

---

## Reinforcement Learning System

The reinforcement module (`reinforcement.js`) implements a lightweight, client-side learning loop that adapts generation behavior based on user interactions.

### How It Works

**Feature Tracking:** Every component type (navbar, hero, services, FAQ, etc.) is tracked as a "feature" within a domain context. Each feature has a numerical score.

**Score Adjustments:**
- Adding a component: **+1** to that feature's score
- Removing a component: **-1** (floor of 0)
- Editing a component: **+0.5** (user values it enough to customize)
- Thumbs up feedback: **+2** to all sections in the current generation
- Thumbs down feedback: **-1** to all sections in the current generation

**Per-Domain Memory:** Scores are maintained separately for each domain. The memory object looks like:
```json
{
  "hospital": { "services": 5, "doctors": 8, "stats": 6 },
  "restaurant": { "menu": 7, "gallery": 4 }
}
```

**Prompt Injection:** During generation, the top 8 highest-scoring features for the current domain are injected into the LLM prompt as priority instructions. The AI is told to emphasize these sections.

**Persistence:** All feature memory and feedback logs are stored in `localStorage`, surviving browser refreshes and sessions. The system caps the feedback log at 50 entries to prevent unbounded growth.

**Feature Normalization:** Component types are normalized to canonical names (e.g., "doctors", "faculty", and "team" all map to "team") to prevent duplicate scoring across synonymous section types.

---

## Project Structure

```
ease-it/
├── index.html            Main builder UI — panels, canvas, modals, toolbars
├── style.css             Complete styling for the builder interface
├── builder.js            Core builder logic — canvas management, component CRUD,
│                         inline editing, drag-and-drop, page management, undo/redo
├── components.js         Component type definitions and renderers — each component
│                         type (hero, navbar, pricing, etc.) has a creation function
├── ai-engine.js          AI orchestrator — coordinates domain detection, section
│                         planning, prompt building, LLM calls, and component mapping
├── domain-detector.js    Keyword-based domain classifier for user prompts
├── prompt-builder.js     Expert prompt construction with domain knowledge injection
├── llm-client.js         OpenRouter API client with JSON response parsing
├── section-mapper.js     Maps LLM JSON output to canvas-compatible components
├── reinforcement.js      Per-domain feature learning from user interactions
├── config.js             API key management and model configuration
├── templates.js          Preset templates for quick-start website generation
├── three-components.js   Three.js powered 3D interactive components
├── preview.js            Full-screen website preview rendering
├── export.js             HTML/CSS/JS code generation and file export
├── deploy.js             Client-side deployment trigger
├── server.js             Express server — static file serving + deploy endpoint
├── package.json          Project metadata and dependencies
└── _deployed/            Output directory for locally deployed sites
```

---

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- An OpenRouter API key ([get one here](https://openrouter.ai/keys))

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/bharath065/Ease-It
   cd Ease-It
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open the builder**
   Navigate to `http://localhost:3456` in your browser.

5. **Configure your API key**
   Click the AI settings icon in the builder toolbar and paste your OpenRouter API key. The key is stored locally in your browser and never sent to any server other than OpenRouter.

---

## Usage

### Generate a Website from a Prompt
1. Open the AI panel from the sidebar.
2. Type a description — e.g., *"Build a modern website for a pediatric dental clinic with appointment booking, doctor profiles, and patient testimonials."*
3. Click **Generate**. The system will detect the domain, plan sections, call the LLM, and populate the canvas.

### Edit Components
- **Text editing:** Click any text element directly on the canvas to edit it inline.
- **Reorder sections:** Drag and drop sections to rearrange the page layout.
- **Delete:** Select a component and hit the delete button.
- **Add components:** Drag new components from the sidebar panel onto the canvas.

### Preview
Click the Preview button in the toolbar to see your site in a full-screen, isolated view — exactly as it would appear when deployed.

### Export
Click Export to download your website as standalone HTML, CSS, and JS files. No dependencies, no build step — open `index.html` in any browser and it works.

### Deploy Locally
Click Deploy to push your site to the built-in Express server. It'll be served at `http://localhost:3456/site/index.html`.

---

## Example Use Cases

**Hospital / Healthcare**
*"Create a website for City General Hospital with departments, doctor profiles, patient statistics, appointment booking, and emergency services info."*
Generates: navbar, hero with hospital tagline, services grid (Cardiology, Neurology, Pediatrics...), doctor cards, patient stats with bar charts, FAQ accordion, contact form with hours.

**Cafe / Restaurant**
*"Build a website for an Italian bistro called Bella Cucina with our menu, story, chef profiles, and reservation info."*
Generates: elegant navbar, hero section, categorized menu (Starters, Mains, Desserts) with real dish names and prices, about section with founding story, testimonials, contact with hours and reservation link.

**Education / Online Learning**
*"Design a website for a coding bootcamp offering full-stack development, data science, and UX design courses."*
Generates: navbar, hero, course cards with pricing/duration/ratings, instructor profiles, student statistics, FAQ about enrollment, pricing tiers, call-to-action.

**E-Commerce**
*"Make a product landing page for a premium electronics brand selling headphones, smartwatches, and laptop accessories."*
Generates: navbar with cart, hero with featured product, product grid with prices and descriptions, feature highlights (free shipping, warranty), customer stats, testimonials, footer.

---

## Future Scope

- **Real-time collaboration** — multiple users editing the same project simultaneously via WebSocket sync.
- **Smarter AI** — fine-tuned models specifically trained on web design patterns, reducing reliance on prompt engineering.
- **Expanded component library** — more interactive components: carousels, modals, animated counters, video sections, maps.
- **Cloud deployment** — one-click deployment to platforms like Vercel, Netlify, or GitHub Pages instead of just local hosting.
- **Component marketplace** — community-contributed components and templates that plug directly into the builder.
- **Version history** — track changes and revert to previous versions of your website.
- **Custom domain support** — connect your own domain to deployed sites.

---

## Conclusion

Ease It was built to close the gap between "drag-and-drop simplicity" and "AI-generated quality." Most tools give you one or the other. This project combines both — a hands-on visual builder with an AI backend that actually understands what kind of website you're building, generates content that doesn't look like it came from a template, and gets better the more you use it.

The domain-aware expert system, realistic content generation, and reinforcement learning loop are what set it apart. It's not just generating HTML from a prompt — it's building a mental model of what works for each type of website and applying that knowledge to every future generation.

---

## License

MIT License. See [LICENSE](LICENSE) for details.
