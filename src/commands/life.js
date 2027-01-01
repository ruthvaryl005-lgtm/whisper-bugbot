import { add, pick, need } from '../registry.js'

const reply = (name, desc, fn) => add('life', name, desc, async ctx => ctx.reply(fn(ctx)))
const choose = (items) => pick(items)

const prayers = {
  morning: 'Father, thank You for the gift of a new day. Guide my thoughts, words and decisions. Give me wisdom to learn, discipline to work faithfully, and kindness toward others. Amen.',
  focus: 'Lord, quiet distractions and help me give my attention to the work in front of me. Teach me patience when learning is difficult and humility when I succeed. Amen.',
  night: 'Lord, thank You for carrying me through today. Help me release what I cannot change, learn from what happened, and rest with a grateful heart. Amen.',
  courage: 'God, give me courage to do what is right, even when it is difficult. Help me act with wisdom, honesty and compassion. Amen.',
  gratitude: 'Father, thank You for the people, opportunities and lessons in my life. Help me notice the good, use my gifts well and encourage someone today. Amen.'
}
const verses = [
  'Proverbs 3:5–6 — Trust in the Lord with all your heart; seek His guidance in all your ways.',
  'Philippians 4:6–7 — Bring your concerns to God in prayer, with thanksgiving.',
  'James 1:5 — If you need wisdom, ask God, who gives generously.',
  'Psalm 119:105 — God’s word is a lamp to your feet and a light to your path.',
  'Colossians 3:23 — Work wholeheartedly, as work offered to the Lord.',
  'Isaiah 40:31 — Those who hope in the Lord find renewed strength.',
  'Micah 6:8 — Act justly, love mercy and walk humbly with your God.'
]
const worship = [
  'Try a worship set built around gratitude: “Goodness of God” — Bethel Music; “Jireh” — Elevation Worship & Maverick City Music; “Gratitude” — Brandon Lake.',
  'For quiet reflection: “The Blessing” — Kari Jobe, Cody Carnes & Elevation Worship; “I Speak Jesus” — Charity Gayle; “Build My Life” — Pat Barrett.',
  'For an uplifting start: “Praise” — Elevation Worship; “Firm Foundation (He Won’t)” — Cody Carnes; “Same God” — Elevation Worship.'
]
const anime = [
  'Spy x Family — a light-hearted action comedy about an unusual found family.',
  'Haikyu!! — teamwork, persistence and volleyball; uplifting sports anime.',
  'Dr. Stone — science, problem-solving and rebuilding civilisation; adventurous.',
  'Cells at Work! — an educational comedy about the human body.',
  'Little Witch Academia — friendship, creativity and magical-school adventures.',
  'A Place Further than the Universe — friendship, courage and an Antarctic expedition.',
  'The Disastrous Life of Saiki K. — fast-paced supernatural comedy.',
  'Barakamon — a gentle slice-of-life story about creativity and community.'
]
const tech = {
  python: 'Python learning path: variables → strings and numbers → conditionals → loops → functions → lists/dictionaries → files → modules → APIs → tests. Build a tiny project after each stage.',
  html: 'HTML path: document structure → semantic elements → links and images → forms → accessibility → tables → metadata. Build a personal profile page.',
  css: 'CSS path: selectors → box model → flexbox → grid → responsive design → variables → transitions → accessibility. Recreate a simple dashboard.',
  linux: 'Linux path: filesystem → permissions → processes → packages → pipes → services → logs → networking basics. Practise in your own Termux environment.',
  networking: 'Networking path: IP addresses → subnets → DNS → DHCP → TCP/UDP → HTTP/HTTPS → TLS → routing → firewalls. Use diagrams and a private lab.',
  git: 'Git path: init → status → add → commit → log → branch → merge → remote → pull request → resolve conflicts. Practise on a test repository.',
  security: 'Defensive security path: updates → unique passwords → MFA → backups → least privilege → phishing awareness → secure Wi-Fi → patching → audit logs → incident response.',
  ai: 'AI path: Python → linear algebra basics → probability → data preparation → model training → evaluation → neural networks → transformers → responsible deployment.'
}
reply('prayer', 'short prayer: morning|focus|night|courage|gratitude', ({ args }) => prayers[(args[0] || 'morning').toLowerCase()] || prayers.morning)
reply('verse', 'a Bible verse reference for reflection', () => choose(verses))
reply('worship', 'worship music suggestions (no lyrics)', () => choose(worship))
reply('worshipset', 'a short worship playlist idea', () => choose(worship))
reply('anime', 'a suitable anime recommendation', () => choose(anime))
reply('animepick', 'pick an anime to try', () => choose(anime))
reply('animegenre', 'recommend an anime by genre: comedy|sports|science|adventure', ({ args }) => {
  const genre = (args[0] || '').toLowerCase()
  const matches = {
    comedy: [anime[0], anime[6]], sports: [anime[1]],
    science: [anime[2], anime[3]], adventure: [anime[4], anime[5]]
  }
  return choose(matches[genre] || anime)
})
reply('pythonpath', 'Python study roadmap', () => tech.python)
reply('htmlpath', 'HTML study roadmap', () => tech.html)
reply('csspath', 'CSS study roadmap', () => tech.css)
reply('linuxpath', 'Linux study roadmap', () => tech.linux)
reply('networkpath', 'computer networking roadmap', () => tech.networking)
reply('gitpath', 'Git and GitHub roadmap', () => tech.git)
reply('aipath', 'artificial intelligence roadmap', () => tech.ai)
reply('defensepath', 'ethical defensive cybersecurity roadmap', () => tech.security)
reply('cyberhygiene', 'basic personal cyber safety checklist', () => 'Keep devices updated; use unique passwords and MFA; lock your screen; review app permissions; back up important files; avoid unknown attachments; verify links independently; use trusted Wi-Fi; never share login codes.')
reply('secureaccount', 'secure an online account', () => 'Use a unique password, enable MFA, save recovery codes privately, review active sessions, remove unknown connected apps, set recovery details, and check recent security alerts.')
reply('termuxtip', 'a safe Termux learning tip', () => 'Keep projects in their own folders, update packages regularly, use version control, back up source files, and never paste commands you do not understand.')
reply('githelp', 'Git command quick reference', () => 'git status — inspect changes\ngit add . — stage changes\ngit commit -m "message" — save a snapshot\ngit log --oneline — view history\ngit pull — fetch and integrate remote changes\ngit push — publish your commits')
reply('sciencetip', 'a science learning prompt', () => choose(['Explain how satellites stay in orbit.', 'Compare conductors and insulators.', 'How do plants convert light into chemical energy?', 'Why do earthquakes produce seismic waves?', 'How does a computer represent text as bits?']))
reply('physicstip', 'a physics concept to explore', () => choose(['Newton’s laws of motion', 'Conservation of energy', 'Waves and frequency', 'Electric circuits and resistance', 'Momentum and collisions', 'Electromagnetic induction']))
reply('mathprompt', 'a mathematics topic to practise', () => choose(['Algebraic equations', 'Functions and graphs', 'Geometry and similarity', 'Probability', 'Trigonometry', 'Sequences and series']))
reply('learn', 'choose a learning topic', () => choose(['Python functions', 'CSS Grid', 'DNS resolution', 'How neural networks learn', 'Electricity and circuits', 'Biblical wisdom literature', 'Anime storytelling and character arcs']))
reply('focus', 'a short focus reset', () => 'Choose one small task. Put distractions aside, work for 20 minutes, then take a short break. Write down the next action before you stop.')
reply('gratitude', 'a gratitude reflection prompt', () => choose(['What is one thing you learned today?', 'Who helped you recently, and how can you thank them?', 'What small opportunity are you grateful for?', 'What progress deserves recognition today?']))
reply('journal', 'a daily journal prompt', () => choose(['What challenged me today, and what did it teach me?', 'What am I curious about right now?', 'What is one thing I can do more thoughtfully tomorrow?', 'Which moment today made me grateful?']))
reply('routine', 'a balanced daily routine idea', () => 'Start with prayer or quiet reflection, choose your top priority, study in focused blocks, move around, take breaks, enjoy a creative interest, and protect time for rest.')
reply('studyplan', 'a simple study session structure', () => '5 min: choose a goal. 25 min: learn one concept. 5 min: break. 20 min: practise without notes. 5 min: mark and record what to review.')
reply('motivate', 'a grounded encouragement', () => choose(['Consistency is built through small actions repeated.', 'You do not need to master everything today; learn the next step.', 'Progress includes asking questions and correcting mistakes.', 'Let your values guide your ambition.']))
reply('wisdom', 'a reflection on wise choices', () => 'Pause before reacting. Check what is true, consider who may be affected, choose the kindest safe action, and be willing to correct yourself.')
reply('techfact', 'a technology fact to explore', () => choose(['The Domain Name System translates human-readable names into network addresses.', 'Public-key cryptography lets people verify signatures without sharing private keys.', 'Version control records how a project changes over time.', 'A compiler translates source code into another representation.']))
reply('aifact', 'an AI concept to explore', () => choose(['Training adjusts model parameters using examples.', 'Evaluation checks how well a model performs on data it did not train on.', 'A language model predicts likely token sequences from context.', 'Human review remains important for high-impact AI decisions.']))
reply('animequote', 'an original anime-style encouragement (not a quote from a show)', () => choose(['Even a quiet step forward changes the path ahead.', 'A strong team makes room for every person to grow.', 'Curiosity turns ordinary days into new adventures.']))
reply('quizme', 'get a safe tech quiz question', () => choose(['What does DNS stand for?', 'Which Git command shows changed files?', 'What does HTML describe?', 'What is the purpose of multi-factor authentication?']))
reply('techglossary', 'explain a basic tech term', ({ args }) => {
  const terms = {
    api: 'An API is a defined way for software systems to communicate.',
    dns: 'DNS maps domain names to network addresses.',
    git: 'Git tracks changes to files and supports collaboration.',
    html: 'HTML gives web pages their structure and meaning.',
    css: 'CSS controls the presentation and layout of web pages.',
    mfa: 'Multi-factor authentication adds another proof of identity beyond a password.',
    linux: 'Linux is an open-source family of operating systems built around the Linux kernel.',
    ai: 'Artificial intelligence describes computer systems performing tasks associated with human intelligence.'
  }
  const term = (args[0] || '').toLowerCase()
  return terms[term] || 'Try: .techglossary api|dns|git|html|css|mfa|linux|ai'
})
reply('prayerlist', 'available prayer themes', () => 'morning · focus · night · courage · gratitude')
reply('interestmenu', 'personal interest commands', () => '.prayer · .verse · .worship · .anime · .animegenre · .pythonpath · .htmlpath · .csspath · .linuxpath · .networkpath · .gitpath · .aipath · .defensepath · .cyberhygiene · .studyplan · .journal · .focus')
