window.CADFLOW_EXAMPLES = [
  {
    id: 'probe-guide',
    taskId: 'cf_0032',
    name: 'Quick-change probe guide',
    domain: 'Mechanical & Product Design',
    category: 'Mechanical',
    objective: 'Build a spindle-carriage fixture around the supplied base-plate drawing.',
    constraint: 'The probe rod and guide block must come out in sequence while the base and receiver stay installed.',
    model: 'GPT-6 Astra', tool: 'FreeCAD', source: 'Figure 11a',
    views: [
      { label: 'Assembly', src: 'assets/examples/probe-guide.webp', role: 'Model output', alt: 'GPT-6 Astra’s probe-guide fixture with a removable guide block and retaining mechanism mounted on a drilled base plate.' },
      { label: 'Base-plate drawing', src: 'assets/examples/probe-drawing.webp', role: 'Supplied drawing · VriMech', source: 'VriMech Desktop CNC Mill · sheet 8020CM-012 Rev A', creditUrl: 'https://vrimech.com/designs/', alt: 'VriMech drawing 8020CM-012 Rev A with the dimensions, hole locations and isometric view of the supplied spindle-carriage base.' }
    ]
  },
  {
    id: 'apartment',
    taskId: 'cf_0061',
    name: 'Three-bedroom apartment',
    domain: 'Architecture & Interiors',
    category: 'Architecture',
    objective: 'Fit a furnished, single-level apartment into a 15 × 11 m footprint using the supplied floor and wall modules.',
    constraint: 'A removable roof exposes room connections and circulation routes for inspection.',
    model: 'Claude Opus 5.5', tool: 'FreeCAD', source: 'Figure 11b',
    views: [
      { label: 'Roof removed', src: 'assets/examples/apartment-layout.webp', role: 'Model output', alt: 'Claude Opus 5.5’s furnished apartment with the roof hidden, exposing rooms, partitions and a yellow circulation route.' },
      { label: 'Room modules', src: 'assets/examples/apartment-modules.webp', role: 'Supplied native components', alt: 'Three separate open-topped room modules in green, blue and ochre, before they are arranged into an apartment.' }
    ]
  },
  {
    id: 'footbridge',
    taskId: 'cf_0086',
    name: 'Modular truss footbridge',
    domain: 'Civil Engineering',
    category: 'Civil',
    objective: 'Span a 36 m water corridor using the supplied bridge components.',
    constraint: 'The design must connect both banks with accessible approaches and accommodate movement at the supports.',
    model: 'GPT-6.1 Sol', tool: 'FreeCAD', source: 'Figure 14m',
    views: [
      { label: 'Full crossing', src: 'assets/examples/footbridge.webp', role: 'Model output', alt: 'GPT-6.1 Sol’s pedestrian bridge with a central truss, a water crossing and long approaches to both banks.' },
      { label: 'Deck bay', src: 'assets/examples/footbridge-deck.webp', role: 'Model output · component detail', source: 'Paired architectural and civil deliverables, panel d', alt: 'One modular deck bay with transverse decking and two side rails, isolated from GPT-6.1 Sol’s bridge assembly.' }
    ]
  },
  {
    id: 'energy-plant',
    taskId: 'cf_0089',
    name: 'District energy plant',
    domain: 'Plant & Facility Layout',
    category: 'Plant',
    objective: 'Lay out heating and cooling equipment, pipework and a service yard on a 110 × 80 m site.',
    constraint: 'Each major unit needs a replacement route that leaves the surrounding plant in place.',
    model: 'GPT-6 Astra', tool: 'FreeCAD', source: 'Figure 14o',
    views: [
      { label: 'Plant layout', src: 'assets/examples/energy-plant.webp', role: 'Model output', alt: 'GPT-6 Astra’s plant layout shows tanks, equipment rooms, an open service yard and colored pipe runs around the site.' },
      { label: 'Chiller access', src: 'assets/examples/plant-service-envelope.webp', role: 'Model output · service envelope', source: 'Paired plant-layout and KiCad PCB deliverables, panel e', alt: 'A transparent envelope shows the space reserved for replacing a chiller alongside the pipe rack.' }
    ]
  },
  {
    id: 'power-board',
    taskId: 'cf_0120',
    name: 'Power distribution PCB',
    domain: 'Circuits & PCB Design',
    category: 'Electronics',
    objective: 'Extend a connector-only KiCad project into a routed board.',
    constraint: 'Two 12 V inputs must feed protected 5 V branches while the original connectors and mounting holes stay in place.',
    model: 'GPT-6 Astra', tool: 'KiCad', source: 'Figure 14q',
    views: [
      { label: 'Routed board', src: 'assets/examples/power-board.webp', role: 'Model output', alt: 'Front copper export of a red power distribution board with four mounting holes, component outlines and routed tracks.' },
      { label: 'Starting board', src: 'assets/examples/power-input.webp', role: 'Supplied native board · plan view', source: 'CADFlow task cf_0120, design.kicad_pcb', alt: 'Plan view of the supplied board, with four fixed two-pin connectors and four mounting holes in an otherwise unrouted layout.' }
    ]
  },
  {
    id: 'guide-drum',
    taskId: 'cf_0006',
    name: 'Quick-clean guide drum',
    domain: 'Mechanical & Product Design',
    category: 'Mechanical',
    objective: 'Build a drum with two oppositely wound wire grooves and a service enclosure.',
    constraint: 'Operators must be able to thread, clean and lubricate the assembly while it is stopped.',
    model: 'Gemini 4 Carbon', tool: 'FreeCAD', source: 'Figure 14d',
    views: [
      { label: 'Drum assembly', src: 'assets/examples/guide-drum.webp', role: 'Model output', alt: 'Gemini 4 Carbon’s grooved drum is held between two supports with a translucent blue guard and separate colored wire guides.' },
      { label: 'Guard detail', src: 'assets/examples/guide-drum-detail.webp', role: 'Model output · enlarged detail', alt: 'Detail of the drum’s grooved surface and the fastening points on its translucent guard.' }
    ]
  }
];
