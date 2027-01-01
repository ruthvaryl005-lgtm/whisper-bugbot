import { add, pick } from '../registry.js'

const send = (name, desc, value) => add('learning', name, desc, ctx => ctx.reply(typeof value === 'function' ? value(ctx) : value))
const choose = items => pick(items)

const lessons = {
  algorithm: 'An algorithm is a finite sequence of clear steps for solving a problem. Start by defining inputs, outputs, and edge cases before writing code.',
  variable: 'A variable is a named reference to a value. Choose names that describe meaning, keep scope small, and avoid reusing a name for unrelated purposes.',
  function: 'A function packages a task behind a clear name and inputs. Prefer one responsibility per function and return a result instead of changing unrelated state.',
  array: 'An array stores an ordered collection. In JavaScript, indexes start at zero; check the array length before accessing an index.',
  object: 'An object groups related values under keys. Use objects to represent entities and keep their structure consistent.',
  loop: 'A loop repeats work. Make sure the loop has a clear stopping condition and test empty and one-item inputs.',
  condition: 'A conditional chooses a path based on a true-or-false expression. Keep conditions readable and handle the alternative case explicitly.',
  debugging: 'Debug systematically: reproduce the issue, read the exact error, isolate the smallest failing example, form one hypothesis, then test it.',
  testing: 'A good test checks observable behaviour. Include a normal case, a boundary case, and an invalid-input case.',
  database: 'A relational database stores data in tables connected by keys. Use constraints to protect data integrity and indexes for frequent lookups.',
  sql: 'SQL retrieves and changes relational data. Learn SELECT, WHERE, ORDER BY, JOIN, GROUP BY, INSERT, UPDATE, and transactions.',
  http: 'HTTP is a request-response protocol. Learn methods, status codes, headers, caching, cookies, and the difference between HTTP and HTTPS.',
  dns: 'DNS resolves domain names into records such as IP addresses. Common record types include A, AAAA, CNAME, MX, and TXT.',
  tls: 'TLS protects data in transit through encryption and authentication. Keep certificates valid and use modern protocol configurations.',
  git: 'Git records project history. Make small commits with clear messages, inspect diffs before committing, and use branches for isolated work.',
  api: 'An API defines how software components communicate. Document inputs, outputs, errors, authentication, and rate limits.',
  accessibility: 'Accessible interfaces use semantic HTML, keyboard navigation, visible focus, sufficient contrast, and labels for controls.',
  responsive: 'Responsive design adapts to different screens. Start with flexible layouts, relative units, and media queries where needed.',
  probability: 'Probability measures how likely an event is, from zero to one. Distinguish independent events from conditional events.',
  physics: 'Physics models matter, motion, energy, and interactions using evidence and mathematical relationships.',
  biology: 'Biology studies living systems, from cells and genetics to ecosystems and evolution.',
  chemistry: 'Chemistry studies substances, their properties, and how they transform through reactions.',
  astronomy: 'Astronomy uses observation and physics to study planets, stars, galaxies, and the wider universe.',
  machinelearning: 'Machine learning finds patterns from data. Separate training and evaluation data to measure whether a model generalises.',
  neuralnetwork: 'A neural network is a parameterised function made of connected computational units. Training adjusts its parameters to reduce a defined loss.',
  promptdesign: 'Clear prompts state the task, context, constraints, and desired output format. Verify important claims rather than assuming a fluent answer is correct.'
}

for (const [name, value] of Object.entries(lessons)) {
  send(name, 'short learning note: ' + name, value)
}

send('studycycle', 'a repeatable study cycle', 'Preview the topic, learn one small section, close your notes and recall the key ideas, practise a question, then review mistakes.')
send('projectidea', 'a beginner-friendly coding project idea', () => choose([
  'Build a command-line study timer with a history file.',
  'Create a personal portfolio with semantic HTML and responsive CSS.',
  'Write a Python quiz that reads questions from a JSON file.',
  'Build a local notes API with input validation and tests.',
  'Make a network glossary with searchable terms.'
]))
send('codeprinciple', 'a software design principle', () => choose([
  'Keep functions small and give them clear responsibilities.',
  'Validate untrusted input at the boundary of your program.',
  'Prefer readable code over clever code.',
  'Handle errors deliberately; do not silently ignore failures.',
  'Write tests for behaviour that matters to users.'
]))
send('researchskill', 'a practical research skill', () => choose([
  'Check who published a claim and when it was published.',
  'Compare primary sources with independent explanations.',
  'Separate measured evidence from opinion and speculation.',
  'Record search terms so you can reproduce your research.',
  'Look for limitations and uncertainty, not only conclusions.'
]))
send('revisionmethod', 'a revision method', () => choose([
  'Use active recall: close the book and explain the idea from memory.',
  'Mix related problem types so you practise choosing the right method.',
  'Review mistakes and write down why the correct method works.',
  'Space short reviews over several days instead of cramming.',
  'Teach the concept aloud using your own example.'
]))
send('techchallenge', 'a safe technology challenge', () => choose([
  'Explain what happens after you enter a website address in a browser.',
  'Write a Python function that checks whether a word is a palindrome.',
  'Create a responsive card layout using CSS Grid.',
  'Draw a diagram showing how a DNS lookup works.',
  'Add three tests to a small project you already own.'
]))
send('learnmenu', 'list learning commands', () => '.algorithm · .variable · .function · .array · .object · .loop · .condition · .debugging · .testing · .database · .sql · .http · .dns · .tls · .git · .api · .accessibility · .responsive · .probability · .physics · .biology · .chemistry · .astronomy · .machinelearning · .neuralnetwork · .promptdesign · .studycycle · .projectidea · .codeprinciple · .researchskill · .revisionmethod · .techchallenge')
