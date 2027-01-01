import { add, pick } from '../registry.js'

const facts = {
  force: 'A force is an interaction that can change an object’s motion. Newton’s second law relates net force, mass, and acceleration: F = ma.',
  inertia: 'Inertia is an object’s resistance to a change in its state of motion. More mass means more inertia.',
  momentum: 'Momentum is mass multiplied by velocity. In an isolated system, total momentum is conserved.',
  energy: 'Energy is the capacity to cause change. It can be transferred or transformed, and total energy is conserved in an isolated system.',
  power: 'Power is the rate of energy transfer or work done. Its SI unit is the watt.',
  work: 'In physics, work is energy transferred when a force causes displacement. For a constant force in the direction of motion, work equals force times distance.',
  gravity: 'Gravity is an attractive interaction between masses. Near Earth’s surface it gives freely falling objects an acceleration of about 9.8 m/s², ignoring air resistance.',
  friction: 'Friction opposes relative motion between surfaces in contact. It can be useful for walking and braking, but also dissipates energy as heat.',
  pressure: 'Pressure is force per unit area. The SI unit is the pascal.',
  density: 'Density is mass per unit volume. Objects may float or sink depending on their average density and the surrounding fluid.',
  wave: 'A wave transfers energy without requiring a net transfer of matter. Waves can be described by wavelength, frequency, amplitude, and speed.',
  frequency: 'Frequency is the number of complete cycles per second. Its SI unit is the hertz.',
  sound: 'Sound is a mechanical wave that needs a medium to travel. It cannot propagate through a vacuum.',
  light: 'Light is electromagnetic radiation. In a vacuum it travels at approximately 3.0 × 10⁸ metres per second.',
  reflection: 'Reflection occurs when a wave reaches a boundary and returns into its original medium. The angle of reflection equals the angle of incidence for a plane mirror.',
  refraction: 'Refraction is a change in wave direction caused by a change in speed as it enters another medium.',
  electricity: 'Electric current is the rate of flow of electric charge. Its SI unit is the ampere.',
  voltage: 'Voltage is electric potential difference: energy transferred per unit charge. Its SI unit is the volt.',
  resistance: 'Resistance describes how strongly a component opposes current. For an ohmic conductor at constant conditions, V = IR.',
  magnetism: 'Magnetism is associated with moving electric charges and magnetic materials. Magnetic fields describe the influence on magnets and moving charges.',
  atom: 'An atom has a nucleus containing protons and usually neutrons, with electrons occupying regions around it.',
  element: 'A chemical element is defined by its number of protons. The periodic table arranges elements by atomic number and recurring properties.',
  isotope: 'Isotopes are atoms of the same element with different numbers of neutrons.',
  molecule: 'A molecule is a group of atoms held together by chemical bonds. It may contain atoms of the same or different elements.',
  bond: 'Chemical bonds arise from interactions involving electrons. Common types include ionic, covalent, and metallic bonding.',
  reaction: 'A chemical reaction rearranges atoms as bonds break and form. Atoms are conserved in ordinary chemical reactions.',
  acid: 'An acid donates protons in the Brønsted–Lowry model. Acidity in aqueous solution is commonly described using pH.',
  base: 'A Brønsted–Lowry base accepts protons. Many bases in water increase hydroxide ion concentration.',
  ph: 'The pH scale describes hydrogen ion activity in aqueous solutions. Lower pH indicates more acidic conditions.',
  catalyst: 'A catalyst increases reaction rate by providing an alternative pathway with lower activation energy, without being consumed overall.',
  cell: 'The cell is the basic structural and functional unit of living organisms.',
  dna: 'DNA stores hereditary information using sequences of four nucleotide bases.',
  gene: 'A gene is a region of DNA that contributes to a functional product, such as a protein or RNA.',
  photosynthesis: 'Photosynthesis converts light energy into chemical energy. In plants it uses carbon dioxide and water to produce sugars and release oxygen.',
  respiration: 'Cellular respiration releases usable energy from nutrients, commonly by transferring energy to ATP.',
  ecosystem: 'An ecosystem includes living organisms and the non-living environment interacting in a place.',
  evolution: 'Evolution is change in inherited characteristics of populations across generations.',
  planet: 'A planet orbits a star, is massive enough to become nearly round, and has cleared its orbital neighbourhood under the standard Solar System definition.',
  star: 'A star is a luminous sphere of plasma powered for most of its life by nuclear fusion in its core.',
  galaxy: 'A galaxy is a gravitationally bound system of stars, gas, dust, and dark matter.',
  moon: 'A natural satellite orbits a planet or other smaller body. Earth’s Moon influences ocean tides.',
  climate: 'Climate describes long-term patterns and averages of weather, usually assessed over decades.',
  weather: 'Weather describes short-term atmospheric conditions such as temperature, precipitation, wind, and cloud cover.',
  data: 'Scientific data should be recorded with units, methods, uncertainty, and enough context for another person to interpret it.',
  hypothesis: 'A scientific hypothesis is a testable proposed explanation. A useful one makes predictions that evidence could support or contradict.',
  experimentalvariable: 'In an experiment, an independent variable is changed, a dependent variable is measured, and controlled variables are kept consistent.',
  measurement: 'A measurement combines a numerical value with a unit. Record precision honestly and avoid implying more certainty than the instrument supports.'
}

for (const [name, value] of Object.entries(facts)) {
  add('science', name, 'science reference: ' + name, ({ reply }) => reply(value))
}
add('sciencepick', 'sciencepick', 'choose a science topic to explore', ({ reply }) => reply(pick([
  'Explore how satellites use orbits to stay above Earth.',
  'Compare series and parallel electric circuits.',
  'Explain how vaccines train the immune system.',
  'Investigate why the sky appears blue.',
  'Compare renewable and non-renewable energy sources.',
  'Learn how astronomers detect planets around distant stars.',
  'Explore how data and uncertainty affect scientific conclusions.',
  'Explain how plants move water from roots to leaves.'
])))
add('experimentidea', 'experimentidea', 'suggest a safe classroom science investigation', ({ reply }) => reply(pick([
  'Compare how quickly different paper shapes fall, keeping paper type and drop height consistent.',
  'Measure shadow length at set times and record how the Sun’s apparent position changes it.',
  'Compare how quickly ice melts in different safe locations, keeping sample sizes similar.',
  'Test how the length of a pendulum affects its period using a small, safe classroom setup.',
  'Observe how quickly water evaporates from equal shallow containers placed in different ordinary conditions.'
])))
add('sciencequiz', 'sciencequiz', 'get a science revision question', ({ reply }) => reply(pick([
  'Physics: What is the SI unit of force?',
  'Chemistry: What determines the atomic number of an element?',
  'Biology: What molecule stores hereditary information?',
  'Astronomy: What force keeps planets in orbit around the Sun?',
  'Physics: What is the relationship between voltage, current and resistance for an ohmic conductor?',
  'Chemistry: What does a catalyst do to the rate of a reaction?',
  'Biology: What is the main role of photosynthesis in plants?',
  'Earth science: How is climate different from weather?'
])))
add('sciencemenu', 'sciencemenu', 'list science reference commands', ({ reply }) => reply(Object.keys(facts).map(name => '.' + name).join(' · ') + ' · .sciencepick · .experimentidea · .sciencequiz'))
