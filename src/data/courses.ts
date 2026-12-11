export type CourseCategory = 'CAD / CAM / CAE' | 'CNC' | 'AI & Smart Tech';

export type CourseFilterKey = 'All' | CourseCategory;

export interface CourseFilterTab {
  key: CourseFilterKey;
  label: string;
  count: number;
}

export const COURSE_CATEGORIES: readonly CourseCategory[] = [
  'CAD / CAM / CAE',
  'CNC',
  'AI & Smart Tech',
];

export interface CourseItem {
  id: string;
  name: string;
  category: CourseCategory;
  /** Standard fee in INR — verify before publishing */
  feeInr: number;
  duration: string;
  level: string;
  shortDesc: string;
  aiIntegration: string;
  tools: string[];
  outcomes: string[];
  modules: string[];
  /** Marks feeInr, duration, level, outcomes, and modules for institute verification */
  needsReview: boolean;
  featured?: boolean;
}

const inrFormatter = new Intl.NumberFormat('en-IN');

export function formatFeeInr(feeInr: number): string {
  return `₹${inrFormatter.format(feeInr)}`;
}

export const COURSES: CourseItem[] = [
  {
    id: 'cad-mechanical-design',
    name: 'CAD Mechanical Design',
    category: 'CAD / CAM / CAE',
    feeInr: 25000,
    duration: '3 – 4 Months',
    needsReview: true,
    level: 'Beginner to Industry Pro',
    shortDesc:
      'Master 2D drafting, parametric 3D part modeling, assembly design, GD&T, and production-ready manufacturing drawings.',
    aiIntegration: 'AI-assisted generative geometry exploration & automated BOM/drafting checks.',
    tools: ['AutoCAD Mechanical', 'SolidWorks-style Parametric 3D', 'GD&T Standards'],
    outcomes: [
      'Create production drawings with tolerances & surface finish callouts',
      'Build complex multi-part mechanical assemblies & exploded views',
      'Prepare job-ready portfolios for automotive & industrial OEMs',
    ],
    modules: [
      'Engineering Drawing & 2D Drafting',
      'Parametric Sketching & 3D Solid Modeling',
      'Assemblies, Interference & Motion Checks',
      'GD&T, Drafting Detailing & Capstone Project',
    ],
    featured: true,
  },
  {
    id: 'cad-sheet-metal',
    name: 'CAD Sheet Metal',
    category: 'CAD / CAM / CAE',
    feeInr: 22000,
    duration: '1.5 – 2 Months',
    needsReview: true,
    level: 'Intermediate',
    shortDesc:
      'Design precision enclosures, brackets, cabinets, and industrial housings with bend allowances, K-factor, and flat-pattern DXFs.',
    aiIntegration: 'AI nesting optimization for minimal scrap & laser-cutting cost estimation.',
    tools: ['Sheet Metal Workbench', 'Flat-Pattern DXF Export', 'Die & Punch Rules'],
    outcomes: [
      'Calculate K-factor, bend deductions, and relief cuts accurately',
      'Generate laser-cut and press-brake ready flat patterns',
      'Design electrical panels, HVAC ducts, and machine enclosures',
    ],
    modules: [
      'Sheet Metal Fundamentals & Bend Tables',
      'Flanges, Hems, Louvers & Forming Tools',
      'Flat Pattern Unfolding & Nesting Prep',
      'Enclosure Fabrication Drawing Project',
    ],
  },
  {
    id: 'cad-civil-architecture',
    name: 'CAD Civil & Architecture Design',
    category: 'CAD / CAM / CAE',
    feeInr: 25000,
    duration: '3 Months',
    needsReview: true,
    level: 'Beginner to Pro',
    shortDesc:
      'Draft residential, commercial, and industrial floor plans, elevations, sections, structural layouts, and municipal submission sheets.',
    aiIntegration: 'AI space-planning optimization & automated structural layout validation.',
    tools: ['AutoCAD Civil/Arch', '2D/3D Building Layouts', 'Estimation Sheets'],
    outcomes: [
      'Prepare sanction drawings, working plans, and structural centerlines',
      'Draft staircases, plumbing, drainage, and site layouts',
      'Produce clear architectural blueprints ready for site execution',
    ],
    modules: [
      'Architectural Drafting & Layer Management',
      'Floor Plans, Elevations & Cross-Sections',
      'Structural Grid, Reinforcement & Site Layout',
      'Submission Drawing & Portfolio Project',
    ],
  },
  {
    id: 'cad-interior-design',
    name: 'CAD Interior Design',
    category: 'CAD / CAM / CAE',
    feeInr: 25000,
    duration: '2.5 – 3 Months',
    needsReview: true,
    level: 'Beginner to Pro',
    shortDesc:
      'Create detailed interior layouts, modular furniture drawings, false-ceiling electrical plans, lighting, and material schedules.',
    aiIntegration: 'AI lighting mood exploration & smart ergonomic layout suggestions.',
    tools: ['CAD 2D/3D Interior', 'Modular Cabinetry Detailing', 'Material BOQs'],
    outcomes: [
      'Draft kitchen, wardrobe, office, and retail interior working drawings',
      'Coordinate false-ceiling, HVAC, and electrical fixture plans',
      'Deliver client-ready interior design documentation packages',
    ],
    modules: [
      'Space Planning & Ergonomics',
      'Custom Furniture & Joinery Detailing',
      'Ceiling, Lighting & Electrical Coordination',
      'Complete Residential/Commercial Interior Project',
    ],
  },
  {
    id: 'cad-electrical-design',
    name: 'CAD Electrical Design',
    category: 'CAD / CAM / CAE',
    feeInr: 18000,
    duration: '2 Months',
    needsReview: true,
    level: 'Intermediate',
    shortDesc:
      'Design single-line diagrams, control panel schematics, PLC wiring layouts, cable schedules, and industrial power distribution plans.',
    aiIntegration: 'AI-assisted wire-routing validation & automated component tag cross-checking.',
    tools: ['AutoCAD Electrical', 'Control Panel Schematics', 'BOM & Wire Numbering'],
    outcomes: [
      'Create IEC/IEEE compliant electrical schematics and panel layouts',
      'Automate wire numbering, terminal strips, and component reports',
      'Support industrial automation, switchgear, and MEP projects',
    ],
    modules: [
      'Electrical Symbols, Standards & SLDs',
      'Control Circuits, Motor Starters & PLC I/O',
      'Panel Layout, Terminal Plans & Reports',
      'Industrial Control Panel Capstone',
    ],
  },
  {
    id: 'cad-textile-design',
    name: 'CAD Textile Design',
    category: 'CAD / CAM / CAE',
    feeInr: 20000,
    duration: '2 Months',
    needsReview: true,
    level: 'Specialized (Ichalkaranji Industry)',
    shortDesc:
      'Tailored for Ichalkaranji’s textile hub — weave structure CAD, jacquard/dobby graph design, repeat patterns, and fabric simulation.',
    aiIntegration: 'AI color-way generation & automated repeat pattern synthesis.',
    tools: ['Textile CAD Suites', 'Weave & Jacquard Graphs', 'Print Repeat Tools'],
    outcomes: [
      'Design dobby, jacquard, shirting, suiting, and saree weave patterns',
      'Simulate yarn counts, reed/pick density, and color-ways digitally',
      'Export production-ready loom punch/electronic jacquard files',
    ],
    modules: [
      'Textile Weave Structures & Yarn Calculations',
      'Dobby & Jacquard Graph Creation',
      'Color-way Management & Digital Fabric Draping',
      'Production-Ready Mill Sample Project',
    ],
  },
  {
    id: 'cad-packaging-design',
    name: 'CAD Packaging Design',
    category: 'CAD / CAM / CAE',
    feeInr: 18000,
    duration: '1.5 – 2 Months',
    needsReview: true,
    level: 'Specialized',
    shortDesc:
      'Structural die-line engineering for corrugated boxes, folding cartons, FMCG packaging, 3D folding previews, and print-ready layouts.',
    aiIntegration: 'AI palletization & die-cut sheet optimization for minimal board waste.',
    tools: ['Structural Die-Line CAD', '3D Fold Simulation', 'Die-Board Layouts'],
    outcomes: [
      'Engineer accurate FEFCO & custom folding carton die-lines',
      'Simulate 3D box folding and artwork alignment before tooling',
      'Prepare plotter-ready and die-making production files',
    ],
    modules: [
      'Paperboard & Corrugated Flute Specifications',
      'Die-Line Creation (Crease, Cut, Perforation)',
      '3D Folding Assembly & Graphic Placement',
      'Production Sheet Nesting Project',
    ],
  },
  {
    id: 'sketchup-vray',
    name: 'SketchUp with V-Ray',
    category: 'CAD / CAM / CAE',
    feeInr: 18000,
    duration: '2 Months',
    needsReview: true,
    level: 'Beginner to Pro',
    shortDesc:
      'Build fast architectural & interior 3D models in SketchUp and render photorealistic daylight, night scenes, and walkthroughs with V-Ray.',
    aiIntegration: 'AI denoising, smart material texture upscaling & lighting presets.',
    tools: ['SketchUp Pro', 'V-Ray Photorealistic Renderer', 'PBR Materials'],
    outcomes: [
      'Model exteriors, interiors, and custom furniture rapidly in 3D',
      'Master V-Ray sun/sky, IES lights, PBR shaders, and camera framing',
      'Produce studio-grade architectural 3D rendering portfolios',
    ],
    modules: [
      '3D Modeling, Groups, Components & Plugins',
      'Materials, UV Mapping & Asset Libraries',
      'V-Ray Lighting, Cameras & Render Elements',
      'Photorealistic Exterior & Interior Portfolio',
    ],
    featured: true,
  },
  {
    id: 'cam-programming',
    name: 'CAM Programming',
    category: 'CAD / CAM / CAE',
    feeInr: 22000,
    duration: '2.5 Months',
    needsReview: true,
    level: 'Intermediate to Pro',
    shortDesc:
      'Generate collision-free 2.5D, 3-axis, and multi-axis toolpaths, stock simulations, and machine-ready G-code post-processing.',
    aiIntegration: 'AI-optimized toolpath feed/speed tuning to cut cycle time and tool wear.',
    tools: ['Industrial CAM Software', 'Toolpath Verification', 'Post-Processors'],
    outcomes: [
      'Program roughing, finishing, pocket, contour, and drilling cycles',
      'Verify stock removal and holder collision in 3D simulation',
      'Post-process clean NC programs for Fanuc/Siemens/Mitsubishi controls',
    ],
    modules: [
      'Machining Strategy, Tooling & Cutting Data',
      '2D Milling, Pocketing & Drilling Cycles',
      '3D Surface Roughing & High-Speed Finishing',
      'Post-Processing & Shop-Floor Setup Sheets',
    ],
    featured: true,
  },
  {
    id: 'cnc-vmc-hmc-programming',
    name: 'CNC / VMC / HMC Programming & Operation',
    category: 'CNC',
    feeInr: 30000,
    duration: '3 Months',
    needsReview: true,
    level: 'Hands-on Job-Oriented',
    shortDesc:
      'Complete G-code & M-code programming, canned cycles, work offsets (G54–G59), tool setting, and live CNC/VMC/HMC shop-floor practice.',
    aiIntegration: 'AI-assisted G-code diagnostics, cycle time estimation & chatter avoidance.',
    tools: ['Fanuc & Siemens Controllers', 'CNC Turning / VMC / HMC', 'Digital Simulators'],
    outcomes: [
      'Write & debug manual G/M-code programs for Turning, VMC & HMC',
      'Perform job clamping, dial alignment, work offset & tool offset setup',
      'Operate machines safely with first-piece inspection using Vernier/Micrometer',
    ],
    modules: [
      'CNC Lathe / VMC / HMC Architecture & Safety',
      'G-Codes, M-Codes & Canned Cycles (G71–G84)',
      'Tool Offsets, Work Offsets & Sub-Programming',
      'Live Machine Operation & Component Machining',
    ],
    featured: true,
  },
  {
    id: 'cae-analysis',
    name: 'CAE (Analysis)',
    category: 'CAD / CAM / CAE',
    feeInr: 22000,
    duration: '2.5 Months',
    needsReview: true,
    level: 'Engineering Graduates & Diploma',
    shortDesc:
      'Finite Element Analysis (FEA) covering geometry cleanup, meshing, linear static stress, modal, thermal, and factor-of-safety validation.',
    aiIntegration: 'AI-guided mesh refinement & surrogate stress-hotspot prediction.',
    tools: ['Industrial FEA / CAE Suites', 'Structural & Thermal Solvers', 'Meshing Tools'],
    outcomes: [
      'Prepare clean 1D/2D/3D meshes with quality checks',
      'Apply realistic boundary conditions, contacts, and load cases',
      'Interpret von Mises stress, deflection, and fatigue life reports',
    ],
    modules: [
      'FEA Theory, Material Models & Geometry Cleanup',
      '1D, Shell & 3D Solid Meshing Strategies',
      'Static Structural, Modal & Thermal Analysis',
      'Design Optimization & Engineering Report Writing',
    ],
  },
  {
    id: 'ai-assisted-design-smart-manufacturing',
    name: 'AI-assisted design and smart manufacturing',
    category: 'AI & Smart Tech',
    feeInr: 30000,
    duration: '2 Months',
    needsReview: true,
    level: 'Next-Gen Industry 4.0',
    shortDesc:
      'Future-proof your engineering career with AI generative design, automated CAD scripting, AI-optimized CNC toolpaths, and predictive quality workflows.',
    aiIntegration: 'Core specialization: Generative CAD + AI CAM Optimization + Smart Factory Telemetry.',
    tools: ['Generative CAD Tools', 'AI Toolpath Optimizers', 'Digital Twin Concepts'],
    outcomes: [
      'Use AI co-pilots to iterate lighter, stronger mechanical parts faster',
      'Automate repetitive CAD drafting and BOM extraction workflows',
      'Apply Industry 4.0 smart manufacturing & predictive maintenance principles',
    ],
    modules: [
      'Generative Design & Topology Optimization',
      'AI Prompting & Automation for CAD Engineers',
      'AI-Optimized CAM Toolpaths & Cycle Reduction',
      'Smart Manufacturing Digital Twin Capstone',
    ],
    featured: true,
  },
];

export function getCourseFilterTabs(): CourseFilterTab[] {
  return [
    { key: 'All', label: 'All', count: COURSES.length },
    ...COURSE_CATEGORIES.map((category) => ({
      key: category,
      label: category,
      count: COURSES.filter((course) => course.category === category).length,
    })),
  ];
}

export function normalizeCourseCategoryParam(raw: string | null): CourseFilterKey {
  if (!raw) return 'All';
  const trimmed = raw.trim();
  if ((COURSE_CATEGORIES as readonly string[]).includes(trimmed)) {
    return trimmed as CourseCategory;
  }

  const normalized = trimmed.toLowerCase();
  if (normalized === 'all') return 'All';
  if (
    normalized === 'cad' ||
    normalized === 'cae' ||
    normalized === 'cam' ||
    normalized === 'cad-cam-cae' ||
    normalized === 'cad / cam / cae' ||
    normalized === 'cae & visualization' ||
    normalized === 'visualization'
  ) {
    return 'CAD / CAM / CAE';
  }
  if (normalized === 'cnc' || normalized === 'cam-cnc' || normalized === 'cam & cnc') {
    return 'CNC';
  }
  if (normalized === 'ai' || normalized === 'ai-smart-tech' || normalized === 'ai & smart tech') {
    return 'AI & Smart Tech';
  }

  return 'All';
}
