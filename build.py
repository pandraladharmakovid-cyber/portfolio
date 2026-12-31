import json, pathlib
root = pathlib.Path('/home/user/portfolio')
tpl = (root/'index.template.html').read_text()

LINKS = {
 'GITHUB':'https://github.com/pandraladharmakovid-cyber',
 'LINKEDIN':'https://www.linkedin.com/in/pandrala-dharma-kovidh-0b1b36357/',
 'INSTAGRAM':'https://www.instagram.com/pandraladharmakovidh/',
 'RESUME':'https://app.bytexl.ai/resumes/shared/611026827939610b4d9529c4',
 'EMAIL':'pandraladharmakovidh@gmail.com',
 'PHONE':'7989509001',
 'PHONE_TEL':'+917989509001',
}

PROJECTS = [
 {'name':'NEURON','cat':'AI / ML','lang':'TypeScript','repo':'https://github.com/pandraladharmakovid-cyber/NEURON','live':'https://neuron-drab.vercel.app',
  'tagline':'Train private AI models entirely in your browser.',
  'desc':'A local-first machine-learning workbench that runs in the browser. Organize your own examples, train and evaluate bounded models on-device, make predictions, compare versions, and export only when you choose — no account, no dataset upload.',
  'stack':['TypeScript','TensorFlow.js','WebRTC','IndexedDB','Vite'],
  'highlights':['Four real studios: images, CSV tables, text/audio/video, and custom numeric models','MobileNet feature extraction + trained classifier head for images','Regularized linear models with train-only preprocessing for CSV','Model-only peer transfer over a WebRTC data channel with checksum verification','173 automated tests passing; private by design']},
 {'name':'AI Developer Agent','cat':'AI / ML','lang':'TypeScript','repo':'https://github.com/pandraladharmakovid-cyber/Ai-agent-developer','live':'https://ai-agent-developer.vercel.app',
  'tagline':'A Level-2 autonomous AI software engineer.',
  'desc':'An autonomous software-engineering system that understands developer tasks, analyzes project files, creates execution plans, runs controlled developer tools, tests changes, and verifies results — following Understand → Plan → Execute → Test → Verify.',
  'stack':['Node.js','Express','TypeScript','PostgreSQL','AI providers','GitHub API'],
  'highlights':['Upload full project folders or ZIPs with relative paths preserved','Structured execution plans and controlled tool execution','Testing and verification lifecycle, not just code generation','Provider-based AI architecture configured via environment variables','PostgreSQL/Aiven persistence and a browser developer interface']},
 {'name':'Find_out','cat':'AI / Security','lang':'TypeScript','repo':'https://github.com/pandraladharmakovid-cyber/Find_out','live':'https://findout-henna.vercel.app',
  'tagline':'AI digital-risk & brand-impersonation protection.',
  'desc':'An AI-assisted cybersecurity platform that detects social-media impersonation, suspicious mobile apps, phishing links, and online threats. It registers legitimate brand assets, scans sources, and explains evidence in plain language — built for the Digital Risk Protection challenge: social and app monitoring.',
  'stack':['React','TypeScript','Node.js','Express','PostgreSQL','AI analysis'],
  'highlights':['Social-media & app-store monitoring with look-alike name/logo detection','0–100 risk gauge with per-factor evidence and source badges','Brand Guard pre-registration conflict checks + one-click e-mail alerts','Trilingual: English, Telugu, Hindi; AI copilot across modules','157 backend tests + 28 end-to-end checks passing']},
 {'name':'AI Tools Directory','cat':'Full Stack','lang':'JavaScript','repo':'https://github.com/pandraladharmakovid-cyber/ai-tools-directory','live':'https://ai-tools-directory-two-xi.vercel.app',
  'tagline':'10,590 AI tools across 19 categories.',
  'desc':'A curated, searchable directory of 10,590 AI tools organized across 19 categories — coding, design, education, productivity, business, research, media and more. 10,119 entries are independently verified, the assistant runs fully in the browser with no hosted model, and bookmarks and comparisons persist locally.',
  'stack':['React 19','Vite 6','JavaScript','Framer Motion','CSS'],
  'highlights':['10,590 unique entries across 19 categories — 10,119 independently verified','Synonym-aware search across names, descriptions, use cases, features, tags and URLs','Pricing filters, sorting, pagination and side-by-side comparison of up to four tools','Fully local assistant: intent matching + retrieval over the bundled catalog, no API key','Live status probes, persistent bookmarks with migration, reduced-motion support']},
 {'name':'AegisFlow','cat':'Systems','lang':'JavaScript','repo':'https://github.com/pandraladharmakovid-cyber/AegisFlow','live':'https://aegisflow-rose.vercel.app',
  'tagline':'A Layer-7 traffic controller inside a 3D world.',
  'desc':'A self-contained Layer-7 traffic controller, reverse-proxy load balancer and resilience engine — with closed-loop adaptive routing, rate limiting, caching, circuit breaking and live observability, zero external AI or API dependencies. The live frontend wraps it in a scroll-driven Three.js world with seven real gates.',
  'stack':['Node.js','React','Three.js','Vite','Playwright'],
  'highlights':['Seven gates: routing, traffic shaping, fault isolation, cache & coalescing, configuration, visibility, adaptation','Weighted, least-active, latency-aware and consistent-hash routing with EWMA feedback','Circuit breakers, health checks, safe retries, bounded cache and shared in-flight coalescing','Real local control room with HTTP traffic, fault injection and request traces','42 controller, 10 browser and 4 integration checks passing; 3840 × 2160 PNG export']},
 {'name':'BriefReady','cat':'AI / Product','lang':'JavaScript','repo':'https://github.com/pandraladharmakovid-cyber/BriefReady','live':'https://briefready-kappa.vercel.app',
  'tagline':'Turn a vague client message into a reviewable brief.',
  'desc':'BriefReady separates what a client actually said from what is unclear or missing — every confirmed claim carries an exact quote you can trace to the source. It produces a deliverables checklist, prioritised questions and change orders, running entirely in the browser with no backend, no AI service and no account.',
  'stack':['Vanilla JavaScript','ES Modules','HTML5','CSS3'],
  'highlights':['Five deterministic stages: intake → extract → verify → review → export','Every claim quoted, verified and labelled confirmed, unclear or excluded','Milestones, scope-creep detection and proposed change orders','Hinglish lexicon, five project lenses and importable Studio Playbooks','165 Node tests + 29 live-proof checks passing; 51 ES modules, zero npm dependencies']},
 {'name':'MINOR','cat':'Mobile','lang':'JavaScript','repo':'https://github.com/pandraladharmakovid-cyber/Minor-','live':'https://minor-app-ashy.vercel.app',
  'tagline':'Android child safety — protect without restricting.',
  'desc':'MINOR is an Android child-safety app presented through a responsive, interactive product site: a cinematic eight-scene feature tour, real app-screen previews and a direct download for the v4.0.0 APK. Protection without restriction, guidance without control.',
  'stack':['HTML5','CSS3','JavaScript','Android'],
  'highlights':['Guardian dashboard, child launcher and PIN-protected controls','Web filter, in-app protection and screen-time limits with per-app rules','Eye Care viewing-distance reminders and Ear Care volume limits','Interactive eight-scene tour plus narrated tour video','MINOR v4.0.0 APK (Android 8.0+) with published SHA-256 checksum']},
 {'name':'FinSight','cat':'Full Stack','lang':'JavaScript','repo':'https://github.com/pandraladharmakovid-cyber/Finsight','live':'https://finsight-gamma-three.vercel.app/',
  'tagline':'Full-stack personal finance intelligence.',
  'desc':'A full-stack personal finance dashboard to track accounts, transactions, budgets, savings goals, debts, and recurring payments, with analytics charts, an audit log, and a live financial overview.',
  'stack':['React 19','Vite','Node.js','Express','PostgreSQL'],
  'highlights':['Accounts, transactions, budgets, savings, debts, recurring payments','Financial analytics with database views for summaries','Triggers for balance maintenance and audit tracking','Backend integration tests plus Vercel routing and browser UI suites','CSV export, search/filter, pagination, input validation, theme + reduced-motion settings']},
 {'name':'EDITOR X','cat':'Software Eng','lang':'TypeScript','repo':'https://github.com/pandraladharmakovid-cyber/editor-x','live':'https://editor-x-seven.vercel.app',
  'tagline':'A VS Code-style dev environment in the browser.',
  'desc':'A browser-based development environment for building, editing, running, and previewing web projects — a professional code editor, project explorer, interactive terminal, live preview, and a browser Node.js runtime in one workspace.',
  'stack':['TypeScript','React','Monaco','xterm.js','WebContainer','Supabase'],
  'highlights':['Monaco Editor bundled locally with per-language workers — offline-safe, no CDN','Real interactive terminal on xterm.js + WebContainer jsh shell with 10,000-line scrollback','Live preview, project upload/download and autosave with Ln/Col position','Supabase email/password authentication with PKCE flow','13 built-in web snippets and 500k+ character large-file modes']},
 {'name':'PhishGuard','cat':'Security','lang':'JavaScript','repo':'https://github.com/pandraladharmakovid-cyber/phishguard-phishing-simulation','live':'https://phishing-simulation-tool.bytexl.live/',
  'tagline':'Learn to spot phishing in a safe simulator.',
  'desc':'An interactive cybersecurity-awareness platform where users practice identifying phishing attempts in realistic simulated scenarios — analyzing messages, spotting warning signs, and choosing the right response, without touching real malicious links.',
  'stack':['React','Vite','JavaScript','React Router'],
  'highlights':['Multiple realistic phishing scenarios with difficulty selection','Simulated sender, subject, message body and warning-sign analysis','Response choices and guided teardown of each attempt','Safe environment for security-awareness training and portfolio demonstration']},
 {'name':'RideLink','cat':'Mobile','lang':'TypeScript','repo':'https://github.com/pandraladharmakovid-cyber/book-ride-for-others','live':None,
  'tagline':'Book an Uber for someone else from their shared location.',
  'desc':'An Android app that turns a friend or family member’s shared WhatsApp location into a ready-to-use Uber pickup and destination — Shared Location → RideLink Pickup → Destination → Uber.',
  'stack':['React Native','Expo','Expo Router','TypeScript','LocationIQ','Uber deep links'],
  'highlights':['Location-based pickup from a shared WhatsApp location','Simple destination entry and Uber handoff via deep link','Android preview APK built with Expo EAS','Mobile-first, designed for speed']},
 {'name':'The Sketchbook','cat':'Web / Creative','lang':'JavaScript','repo':'https://github.com/pandraladharmakovid-cyber/pandraladharmakovid-cyber','live':'https://kovidh-sketchbook.vercel.app',
  'tagline':'A portfolio that is also a flipping sketchbook.',
  'desc':'This GitHub profile is bound as a physical sketchbook: a cinematic web book whose pages curl and turn with spring physics. Six plates cover the builder, the arsenal, featured work, the shelf and correspondence — and every plate in the live book opens its link.',
  'stack':['JavaScript','HTML5','CSS3','Spring physics','GitHub Pages'],
  'highlights':['Drag or click a page to turn it — the paper curls with spring physics','Click any project plate to open a detail card with live demo and source','2.3× loupe magnifier for fine print, plus zoom and keyboard plate turning','Six plates: cover, builder, arsenal, featured, shelf, correspondence','Ships with exported plate artwork and a hotspot map for every link']},
 {'name':'Portfolio','cat':'Web / Creative','lang':'HTML','repo':'https://github.com/pandraladharmakovid-cyber/portfolio','live':'https://kovidh-portfolio.vercel.app',
  'tagline':'The night-orchard portfolio you are standing in.',
  'desc':'This site: a cinematic single-page portfolio built as a night orchard. A scroll-driven WebGL camera walk, project doors carved as real 3D geometry with a lit room behind each one, a skill orchard hanging from a great tree, and a contact afterlight — plus a no-WebGL fallback.',
  'stack':['WebGL','Three.js','JavaScript','HTML5','CSS3','Vercel'],
  'highlights':['Scroll-driven WebGL camera rig across five chapters','Real 3D doors: stone arch, iron-bound oak leaves, reading room behind','Bloom, chromatic-aberration, grain and vignette post chain','Skill plaques that hang and sway over the orchard, with a legend','Graceful no-WebGL CSS fallback and reduced-motion support']},
 {'name':'Unrestricted AI Interface','cat':'AI / ML','lang':'JavaScript','repo':'https://github.com/pandraladharmakovid-cyber/unrestricted-ai-interface','live':None,
  'tagline':'A local LLM chat interface for LM Studio.',
  'desc':'A React interface connected to a local LLM running via LM Studio for fast, on-device inference with no external API. Built strictly for educational and research purposes.',
  'stack':['React','JavaScript','LM Studio'],
  'highlights':['Connects to a local LLM via LM Studio','Fast local inference — no API needed','Chat interface for open/local models','Educational & research use only']},
 {'name':'Python DSA','cat':'Software Eng','lang':'Python','repo':'https://github.com/pandraladharmakovid-cyber/py-dsa-','live':None,
  'tagline':'DSA practice & technical-interview preparation.',
  'desc':'A growing repository of data-structures-and-algorithms problems solved in Python as part of CRT (Campus Recruitment Training) classes and additional practice — tracking patterns, complexity, and progress.',
  'stack':['Python'],
  'highlights':['Data structures, algorithms and complexity analysis','Algorithmic patterns and problem-solving techniques','CRT class problems and coding-challenge practice','Consistent record of learning progress']},
]

SKILLS = [
 {'cat':'Frontend','items':['React.js','JavaScript','TypeScript','HTML5','CSS3','Responsive Web Design']},
 {'cat':'Backend','items':['Node.js','Express.js','REST API','PostgreSQL','SQL','Database Design']},
 {'cat':'AI/ML','items':['Artificial Intelligence','Machine Learning','LLMs','AI Agents','Generative AI','TensorFlow','API Integration']},
 {'cat':'Software Engineering','items':['Full Stack Development','Software Engineering','Git','GitHub','Debugging','Testing/QA']},
 {'cat':'Additional','items':['React Native','Expo','Python','Web Development','Supabase']},
]

FEATURED = {'NEURON','Find_out','AI Tools Directory'}
for p in PROJECTS:
    p['featured'] = p['name'] in FEATURED
_orig = {id(p): i for i, p in enumerate(PROJECTS)}
PROJECTS.sort(key=lambda p: (not p['featured'], _orig[id(p)]))

data_script = '<script>window.__PROJECTS=%s;window.__SKILLS=%s;window.__LINKS=%s;</script>' % (
 json.dumps(PROJECTS), json.dumps(SKILLS), json.dumps(LINKS))

out = tpl
for k,v in LINKS.items():
    out = out.replace('{{%s}}'%k, v)
out = out.replace('{{DATA_SCRIPT}}', data_script)
assert '{{' not in out, 'unreplaced placeholder'
(root/'public/index.html').write_text(out)
print('index.html bytes', len(out))
print('projects', len(PROJECTS), 'skill plaques', sum(len(g['items']) for g in SKILLS))
