import { add } from '../registry.js'

const snippets = {
  htmlstarter: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My page</title>
</head>
<body>
  <main><h1>Hello, world!</h1></main>
</body>
</html>`,
  htmlform: `<form>
  <label for="email">Email</label>
  <input id="email" name="email" type="email" autocomplete="email" required>
  <button type="submit">Continue</button>
</form>`,
  htmlsemantic: 'Use semantic elements such as header, nav, main, section, article, aside, and footer to describe the purpose of page regions.',
  cssgrid: `.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}`,
  cssflex: `.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}`,
  cssmobile: `/* Start with a flexible layout; add breakpoints when content needs them. */
.container { width: min(100% - 2rem, 70rem); margin-inline: auto; }
img { max-width: 100%; height: auto; }`,
  jsconst: `const projectName = 'Whisper BugBot';
console.log(projectName);`,
  jsfunction: `function greet(name) {
  return 'Hello, ' + name + '!';
}
console.log(greet('developer'));`,
  jsarray: `const topics = ['Python', 'HTML', 'Networking'];
for (const topic of topics) console.log(topic);`,
  jsobject: `const project = {
  name: 'My project',
  status: 'learning',
  version: '1.0.0'
};
console.log(project.name);`,
  jsjson: `const data = { ok: true, count: 3 };
const text = JSON.stringify(data);
const parsed = JSON.parse(text);`,
  jsdom: `const heading = document.querySelector('h1');
if (heading) heading.textContent = 'Updated safely';`,
  pyhello: `def greet(name):
    return f"Hello, {name}!"

print(greet("developer"))`,
  pyinput: `name = input("What is your name? ").strip()
if name:
    print(f"Hello, {name}!")
else:
    print("Hello!")`,
  pyloop: `topics = ["Python", "HTML", "Networking"]
for topic in topics:
    print(topic)`,
  pyfunction: `def add_numbers(a, b):
    return a + b

print(add_numbers(3, 4))`,
  pylist: `scores = [12, 18, 15]
average = sum(scores) / len(scores)
print(average)`,
  pydict: `profile = {"name": "Ada", "role": "developer"}
print(profile.get("role", "unknown"))`,
  pyerror: `try:
    number = int("42")
except ValueError:
    print("Please provide a whole number.")
else:
    print(number)`,
  pyjson: `import json

data = {"project": "BugBot", "active": True}
encoded = json.dumps(data, indent=2)
print(encoded)`,
  pytest: `def test_add_numbers():
    assert add_numbers(2, 3) == 5
    assert add_numbers(0, 0) == 0`,
  gitstatus: 'git status\ngit diff\ngit log --oneline -5',
  gitbranch: 'git switch -c feature/my-change\n# Make and test your changes\ngit add .\ngit commit -m "Add my change"',
  gitignore: 'Common entries for a Node project:\nnode_modules/\n.env\n*.log\n.DS_Store',
  npmstart: 'Add a start script to package.json, then run:\nnpm run start',
  nodecheck: 'Check a JavaScript file for syntax errors:\nnode --check src/index.js',
  envsafe: 'Keep secrets in environment variables. Add .env to .gitignore, commit only .env.example with placeholder values, and rotate any secret that was accidentally published.',
  readme: 'A useful README explains: what the project does, features, requirements, installation, configuration, how to run tests, deployment, and how to report issues.',
  apierrors: 'Return clear API errors: use appropriate HTTP status codes, avoid exposing stack traces, validate request data, and log diagnostic details privately.',
  weba11y: 'Before shipping a page, test keyboard navigation, visible focus, form labels, image alt text, heading order, and reduced-motion preferences.'
}

for (const [name, value] of Object.entries(snippets)) {
  add('developer', name, 'developer reference: ' + name, ({ reply }) => reply(value))
}
add('devmenu', 'devmenu', 'list developer reference commands', ({ reply }) => reply(Object.keys(snippets).map(name => '.' + name).join(' · ')))
