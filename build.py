import json, base64, pathlib, re
root = pathlib.Path('/home/user/portfolio')
img = json.load(open(root/'data/img.json'))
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
 {'name':'Find_out','cat':'AI / Security','lang':'TypeScript','repo':'https://github.com/pandraladharmakovid-cyber/Find_out','live':None,
  'tagline':'AI digital-risk & brand-impersonation protection.',
  'desc':'An AI-assisted cybersecurity platform that detects social-media impersonation, suspicious mobile apps, phishing links, and online threats. It registers legitimate brand assets, scans sources, and explains evidence in plain language. HacXLerate 2026 Round-2 qualifier.',
  'stack':['React','TypeScript','Node.js','Express','PostgreSQL','AI analysis'],
  'highlights':['Social-media & app-store monitoring with look-alike name/logo detection','0–100 risk gauge with per-factor evidence and source badges','Brand Guard pre-registration conflict checks + one-click e-mail alerts','Trilingual: English, Telugu, Hindi; AI copilot across modules','157 backend tests + 28 end-to-end checks passing']},
 {'name':'FinSight','cat':'Full Stack','lang':'JavaScript','repo':'https://github.com/pandraladharmakovid-cyber/Finsight','live':'https://finsight-gamma-three.vercel.app/',
  'tagline':'Full-stack personal finance intelligence.',
  'desc':'A full-stack personal finance dashboard to track accounts, transactions, budgets, savings goals, debts, and recurring payments, with analytics charts, an audit log, and a live financial overview.',
  'stack':['React','Vite','Node.js','Express','PostgreSQL'],
  'highlights':['Accounts, transactions, budgets, savings, debts, recurring payments','Financial analytics with database views for summaries','Triggers for balance maintenance and audit tracking','CSV export, search/filter, pagination, input validation','Theme + reduced-motion settings and health checks']},
 {'name':'EDITOR X','cat':'Software Eng','lang':'TypeScript','repo':'https://github.com/pandraladharmakovid-cyber/editor-x','live':'https://editor-x-seven.vercel.app',
  'tagline':'A VS Code-style dev environment in the browser.',
  'desc':'A browser-based development environment for building, editing, running, and previewing web projects — a professional code editor, project explorer, interactive terminal, live preview, and a browser Node.js runtime in one workspace.',
  'stack':['TypeScript','Monaco','Node runtime','Web'],
  'highlights':['Full editor + project explorer + interactive terminal','Live preview and browser-based Node.js runtime','Project upload/download tools and authentication','Developer-focused workflow features in a single workspace']},
 {'name':'AI Tools Directory','cat':'Full Stack','lang':'JavaScript','repo':'https://github.com/pandraladharmakovid-cyber/ai-tools-directory','live':'https://aitoolsdirectory.bytexl.live/',
  'tagline':'1,012 AI tools across 19 categories.',
  'desc':'A curated, searchable directory of 1,012 AI tools organized across 19 categories — coding, design, education, productivity, business, research, media and more — with bookmarks that persist locally.',
  'stack':['React','Vite','JavaScript','CSS'],
  'highlights':['Search across names, descriptions, categories, uses and features','Browse by 19 categories with paginated listings','Bookmark favorites persisted in browser local storage','Pricing, platform and feature metadata per tool','Fast, responsive, dark client-side experience']},
 {'name':'PhishGuard','cat':'Security','lang':'JavaScript','repo':'https://github.com/pandraladharmakovid-cyber/phishguard-phishing-simulation','live':'https://phishing-simulation-tool.bytexl.live/',
  'tagline':'Learn to spot phishing in a safe simulator.',
  'desc':'An interactive cybersecurity-awareness platform where users practice identifying phishing attempts in realistic simulated scenarios — analyzing messages, spotting warning signs, and choosing the right response, without touching real malicious links.',
  'stack':['React','Vite','JavaScript'],
  'highlights':['Realistic simulated phishing scenarios','Warning-sign analysis and response choices','Safe environment for security awareness training','Built for education and portfolio demonstration']},
 {'name':'RideLink','cat':'Mobile','lang':'TypeScript','repo':'https://github.com/pandraladharmakovid-cyber/book-ride-for-others','live':None,
  'tagline':'Book an Uber for someone else from their shared location.',
  'desc':'An Android app that turns a friend or family member’s shared WhatsApp location into a ready-to-use Uber pickup and destination — Shared Location → RideLink Pickup → Destination → Uber.',
  'stack':['React Native','Expo','Expo Router','TypeScript','LocationIQ','Uber deep links'],
  'highlights':['Location-based pickup from a shared location','Simple destination entry and Uber handoff via deep link','Mobile-first, designed for speed','Android build via Expo EAS']},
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
for k,v in img.items():
    out = out.replace('{{%s}}'%k.upper(), v)
for k,v in LINKS.items():
    out = out.replace('{{%s}}'%k, v)
# foreground cutouts -> data uri
fgmap = {'fg-grass':'fg-grass.webp','fg-pine':'fg-pine.webp','fg-sakura':'fg-sakura.webp','fg-lantern':'fg-lantern.webp','fg-leaves':'fg-leaves.webp','fg-bush':'fg-bush.webp'}
for key,fn in fgmap.items():
    b = (root/'public/lib'/fn).read_bytes()
    uri = 'data:image/webp;base64,'+base64.b64encode(b).decode()
    out = out.replace('lib/'+fn, uri)
out = out.replace('{{DATA_SCRIPT}}', data_script)
assert '{{' not in out, 'unreplaced placeholder'
(root/'public/index.html').write_text(out)
print('index.html bytes', len(out))
print('projects', len(PROJECTS), 'skill fruits', sum(len(g['items']) for g in SKILLS))
