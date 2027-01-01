import { add, pick } from '../registry.js'

const terms = {
  clarity: 'Clarity means making the intended meaning easy to understand. Prefer familiar words, concrete examples, and direct sentence structure.',
  concise: 'Concise writing removes words that do not add meaning. Keep necessary context; do not cut details the reader needs.',
  audience: 'Audience awareness means adapting vocabulary, detail, and tone to the reader’s needs and background.',
  thesis: 'A thesis statement expresses the central claim of an essay and gives the reader a guide to the argument.',
  paragraph: 'A focused paragraph develops one main idea with explanation, evidence, and a link to the wider point.',
  transition: 'A transition connects ideas and shows the relationship between them, such as contrast, cause, sequence, or example.',
  evidence: 'Evidence supports a claim. Explain how the evidence relates to your point and cite its source when appropriate.',
  citation: 'A citation identifies the source of borrowed ideas, facts, or quotations so readers can verify and credit the work.',
  paraphrase: 'A paraphrase restates a source idea in genuinely new wording and structure while preserving its meaning and citing the source.',
  summary: 'A summary presents the main ideas of a longer work in a shorter form without adding unsupported claims.',
  tone: 'Tone is the writer’s attitude conveyed through word choice and sentence style. Keep tone appropriate to purpose and audience.',
  activevoice: 'Active voice usually places the actor before the action, making many sentences more direct.',
  passivevoice: 'Passive voice focuses on the action or recipient. It is useful when the actor is unknown or less important.',
  punctuation: 'Punctuation clarifies sentence structure and meaning. Read a sentence aloud, then check whether commas and full stops match its structure.',
  apostrophe: 'An apostrophe can show possession or omitted letters in contractions. Do not use it to make ordinary plurals.',
  semicolon: 'A semicolon can connect closely related independent clauses or separate complex list items.',
  colon: 'A colon introduces an explanation, example, or list after a complete introductory clause.',
  subjectverb: 'A subject and verb must agree in number. Identify the true subject, especially when extra phrases appear between subject and verb.',
  tense: 'Verb tense locates an action in time. Keep tense consistent unless the time relationship changes.',
  pronoun: 'A pronoun replaces a noun. Make sure its reference is clear and its number agrees with the intended noun.',
  vocabulary: 'Build vocabulary by learning a word in context, noting its part of speech, and writing an original sentence with it.',
  idiom: 'An idiom is an expression whose meaning is not always predictable from the individual words.',
  synonym: 'A synonym is a word with a similar meaning, but synonyms may differ in tone, strength, or context.',
  antonym: 'An antonym is a word with an opposite meaning in a particular context.',
  homophone: 'Homophones sound alike but have different meanings or spellings, such as there, their, and they’re.',
  alliteration: 'Alliteration is the repetition of initial consonant sounds in nearby words, often used for rhythm or emphasis.',
  metaphor: 'A metaphor describes one thing in terms of another to create an implied comparison.',
  simile: 'A simile makes an explicit comparison, often using “like” or “as”.',
  personification: 'Personification gives human qualities or actions to non-human things.',
  imagery: 'Imagery uses sensory language to help readers imagine sights, sounds, textures, tastes, or smells.',
  irony: 'Irony involves a contrast between expectation and reality, or between what is said and what is meant.',
  theme: 'A theme is a central idea explored by a text. Support a theme interpretation with patterns and evidence from the work.',
  character: 'Characterisation is how a writer reveals a character through actions, dialogue, thoughts, relationships, and description.',
  setting: 'Setting is the time and place of a story. It can shape mood, conflict, and character choices.',
  plot: 'Plot is the arrangement of events in a narrative, including conflict, development, climax, and resolution.',
  narrator: 'A narrator is the voice that tells a story. Do not automatically assume the narrator is the author.',
  viewpoint: 'Point of view shapes which information readers receive and how close they are to a character’s experience.',
  revision: 'Revision improves ideas, structure, and clarity. Editing then focuses on sentence-level accuracy and presentation.',
  proofreading: 'Proofreading is a final check for spelling, grammar, punctuation, formatting, and missing words.',
  email: 'A useful email has a clear subject, greeting, purpose, necessary context, requested action, and courteous close.',
  report: 'A report presents information in an organised way, often with a purpose, method, findings, discussion, and recommendations.',
  debate: 'A strong debate argument makes a clear claim, supports it with relevant evidence, and addresses counterarguments fairly.',
  criticalreading: 'Critical reading asks who created a text, what it claims, what evidence it uses, what it leaves out, and whose perspective is missing.'
}

for (const [name, description] of Object.entries(terms)) {
  add('writing', name, 'English and writing reference: ' + name, ({ reply }) => reply(description))
}
add('writingprompt', 'writingprompt', 'get a short writing exercise', ({ reply }) => reply(pick([
  'Write a paragraph explaining a technology concept to a complete beginner.',
  'Summarise a chapter in five sentences without copying its wording.',
  'Write a balanced argument with one claim, two reasons, and one counterargument.',
  'Describe a place using at least three kinds of sensory imagery.',
  'Write a clear project update with progress, blockers, and next steps.',
  'Explain a scientific idea using an analogy, then state where the analogy stops working.'
])))
add('vocabquiz', 'vocabquiz', 'get an English vocabulary question', ({ reply }) => reply(pick([
  'What is an antonym?',
  'Which punctuation mark can connect two closely related independent clauses?',
  'What is the difference between a metaphor and a simile?',
  'What does “concise” mean in writing?',
  'What is a thesis statement?',
  'Why should a paraphrase still cite its source?'
])))
add('essayoutline', 'essayoutline', 'get a simple essay outline', ({ reply }) => reply('Introduction: context and thesis. Body paragraph 1: first reason with evidence and explanation. Body paragraph 2: second reason with evidence and explanation. Body paragraph 3: counterargument or further point. Conclusion: synthesise the argument without introducing a new major claim.'))
add('writingmenu', 'writingmenu', 'list writing reference commands', ({ reply }) => reply(Object.keys(terms).map(name => '.' + name).join(' · ') + ' · .writingprompt · .vocabquiz · .essayoutline'))
