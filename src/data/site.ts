// Central site content. Edit copy here; pages read from this file.

export const site = {
  name: 'Nanofab Innovations',
  legalName: 'Nanofab Innovations Pvt. Ltd.',
  tagline: 'Engineering Innovation. Enabling Possibilities.',
  description:
    'Nanofab Innovations is a full-stack electronics engineering and manufacturing company delivering PCB design and manufacturing, embedded systems, hardware engineering, IoT and intelligent automation.',
  pillars: ['PCB Engineering', 'Embedded Systems', 'Product Development', 'IoT & Automation'],
  // TODO: replace with real contact details
  contact: {
    email: '',
    phone: '',
    address: '',
  },
  social: {
    linkedin: '',
  },
  // Legal entity details used by the Privacy Policy, Terms and footer.
  // Empty values render as highlighted placeholders on the legal pages.
  legal: {
    cin: '', // Corporate Identification Number, e.g. U26100KA2024PTC000000
    registeredAddress: '',
    jurisdictionCity: '', // courts with jurisdiction, e.g. "Bengaluru, Karnataka"
    grievanceOfficer: { name: '', designation: 'Grievance Officer', email: '', phone: '' },
    privacyEmail: '', // inbox for privacy / data requests
    lastUpdated: '23 November 2026',
    reviewedByCounsel: false, // set true once counsel approves; hides the draft notice
  },
};

export type NavItem = { label: string; href: string; children?: { label: string; href: string; desc?: string }[] };

export const nav: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  {
    label: 'Services',
    href: '/services',
    children: [
      { label: 'PCB Design & Manufacturing', href: '/services#pcb', desc: 'Schematic to assembled boards' },
      { label: 'Embedded Systems Engineering', href: '/services#embedded', desc: 'Hardware, firmware, Linux' },
      { label: 'End-to-End Product Development', href: '/services#product', desc: 'Idea to production' },
      { label: 'IoT, AI & Intelligent Automation', href: '/services#iot', desc: 'Connected, smart systems' },
      { label: 'Robotics & Automation', href: '/services#robotics', desc: 'Intelligent machines' },
      { label: 'Engineering Talent & Consulting', href: '/services#talent', desc: 'Specialist engineers' },
      { label: 'Engineering Capabilities', href: '/capabilities', desc: 'What we can build' },
    ],
  },
  { label: 'Industries', href: '/industries' },
  { label: 'Products', href: '/products' },
  {
    label: 'Resources',
    href: '/resources',
    children: [
      { label: 'News & Updates', href: '/resources/blog', desc: 'Company news and practical notes' },
      { label: 'Engineering Insights', href: '/resources/insights', desc: 'In-depth technical articles' },
      { label: 'FAQ', href: '/resources/faq', desc: 'Common questions' },
      { label: 'Case Studies', href: '/case-studies', desc: 'Projects we have delivered' },
      { label: 'BOM Upload & Quotation', href: '/resources/bom-upload', desc: 'Get component quotes' },
      { label: 'Infrastructure', href: '/infrastructure', desc: 'Smart street lighting' },
      { label: 'Management Team', href: '/team', desc: 'Our leadership' },
    ],
  },
  { label: 'Blogs', href: '/resources/blog' },
  { label: 'Contact', href: '/contact' },
];

export const footerLinks = {
  quick: [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { label: 'Services', href: '/services' },
    { label: 'Industries', href: '/industries' },
    { label: 'Products', href: '/products' },
    { label: 'Resources', href: '/resources' },
    { label: 'Blogs', href: '/resources/blog' },
    { label: 'Engineering Insights', href: '/resources/insights' },
    { label: 'Contact', href: '/contact' },
  ],
  company: [
    { label: 'Engineering Capabilities', href: '/capabilities' },
    { label: 'Case Studies', href: '/case-studies' },
    { label: 'Infrastructure', href: '/infrastructure' },
    { label: 'Management Team', href: '/team' },
    { label: 'BOM Upload', href: '/resources/bom-upload' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms & Conditions', href: '/terms' },
    { label: 'Disclaimer', href: '/disclaimer' },
    { label: 'Image Credits', href: '/credits' },
  ],
};

// ---------- Home ----------
export const whatWeDo = [
  { icon: 'CircuitBoard', title: 'PCB Design & Manufacturing', href: '/services#pcb', text: 'Schematic and layout through fabrication, stencils and assembly.' },
  { icon: 'Cpu', title: 'Electronic Hardware Development', href: '/services#product', text: 'Robust hardware architecture and circuit design for real-world products.' },
  { icon: 'Code', title: 'Embedded Systems & Firmware Engineering', href: '/services#embedded', text: 'Firmware, embedded Linux and hardware-software integration.' },
  { icon: 'Boxes', title: 'PCB Assembly & Component Sourcing', href: '/resources/bom-upload', text: 'Reliable assembly backed by component sourcing support.' },
  { icon: 'Wifi', title: 'IoT, AI & Intelligent Automation', href: '/services#iot', text: 'Connected devices, sensing, remote monitoring and smart control.' },
  { icon: 'Rocket', title: 'End-to-End Product Development', href: '/services#product', text: 'One partner from concept to production-ready product.' },
];

export const journey = [
  { title: 'Concept & Requirement Analysis', icon: 'Lightbulb' },
  { title: 'System Architecture & Design', icon: 'Network' },
  { title: 'Hardware & PCB Development', icon: 'CircuitBoard' },
  { title: 'Component Sourcing & Manufacturing', icon: 'Factory' },
  { title: 'Firmware Development & Integration', icon: 'Code' },
  { title: 'Testing, Validation & Deployment', icon: 'ShieldCheck' },
];

export const whyNanofab = [
  { icon: 'Layers', title: 'End-to-end engineering capabilities' },
  { icon: 'Puzzle', title: 'Integrated hardware and software expertise' },
  { icon: 'Truck', title: 'Manufacturing and component sourcing support' },
  { icon: 'Building2', title: 'Solutions for startups and established businesses' },
  { icon: 'Wrench', title: 'Engineering-focused approach' },
  { icon: 'TrendingUp', title: 'Scalable product development support' },
];

// ---------- Services ----------
export const services = [
  {
    id: 'pcb',
    icon: 'CircuitBoard',
    title: 'PCB Design & Manufacturing',
    intro: 'From circuit concepts to production-ready circuit boards.',
    body: 'Nanofab provides comprehensive PCB engineering and manufacturing solutions for electronic products across multiple industries. We support customers throughout the PCB lifecycle, from schematic development and layout engineering to fabrication, component sourcing and assembly.',
    idealFor: 'Product manufacturers, OEMs, startups, R&D teams and electronics developers.',
    items: [
      'PCB Schematic Design & Circuit Development',
      'PCB Layout & Routing',
      'Multilayer PCB Design',
      'Rigid, Flexible & Rigid-Flex PCBs',
      'High-Speed & High-Density PCB Design',
      'PCB Fabrication & Prototyping',
      'SMT & Through-Hole Assembly',
      'PCB Stencil Manufacturing',
      'Electronic Component Sourcing',
      'PCB Testing & Quality Inspection',
    ],
  },
  {
    id: 'embedded',
    icon: 'Cpu',
    title: 'Embedded Systems Engineering',
    intro: 'Intelligent hardware powered by reliable embedded engineering.',
    body: 'We design and develop customized embedded systems that bring hardware and software together. Our engineering approach focuses on performance, reliability, connectivity and application-specific requirements.',
    idealFor: 'Industrial electronics, automotive systems, connected devices and intelligent equipment manufacturers.',
    items: [
      'Embedded Hardware Design',
      'Microcontroller & Microprocessor Integration',
      'ARM-Based System Development',
      'Firmware Development',
      'Embedded Linux Development',
      'Device Drivers & BSP Integration',
      'Communication Protocols – UART, SPI, I2C, CAN',
      'Wireless Connectivity – Wi-Fi, Bluetooth, BLE',
      'Hardware-Software Integration',
      'Hardware Debugging & Validation',
    ],
  },
  {
    id: 'product',
    icon: 'Rocket',
    title: 'End-to-End Electronic Product Development',
    intro: 'From an initial idea to a market-ready electronic product.',
    body: 'We help businesses transform concepts into functional electronic products through an integrated engineering and development process. Our multidisciplinary approach connects hardware, firmware, software, prototyping and manufacturing.',
    idealFor: 'Startups, product companies, innovators and enterprises developing new electronic products.',
    items: [
    ],
  },
  {
    id: 'iot',
    icon: 'Wifi',
    title: 'IoT, AI & Intelligent Automation',
    intro: 'Connecting devices. Enabling intelligence. Driving automation.',
    body: 'Nanofab develops connected and intelligent technology solutions that help organizations improve operational efficiency, automate processes and make data-driven decisions.',
    idealFor: 'Smart manufacturing, industrial automation, smart infrastructure, energy management and connected products.',
    items: [
      'IoT Device & Gateway Development',
      'Industrial IoT (IIoT) Solutions',
      'Sensor Integration & Data Acquisition',
      'Wireless Communication Systems',
      'Edge Computing & Edge AI',
      'AI/ML Model Integration',
      'Intelligent Monitoring & Control Systems',
      'Cloud & Device Connectivity',
      'Industrial Automation',
      'Data Visualization & Monitoring Dashboards',
    ],
  },
  {
    id: 'robotics',
    icon: 'Bot',
    title: 'Robotics & Automation Engineering',
    intro: 'Engineering intelligent machines for real-world applications.',
    body: 'We support the development of robotics and automation systems by integrating electronic hardware, embedded controllers, sensors, firmware and intelligent control technologies.',
    idealFor: 'Industrial automation, research institutions, robotics startups and next-generation manufacturing.',
    items: [
      'Robotics Hardware & Control Systems',
      'Embedded Robotics Development',
      'Sensor & Actuator Integration',
      'Motor Control & Motion Systems',
      'Autonomous System Integration',
      'Robotics Communication & Connectivity',
      'AI-Based Perception Integration',
      'Prototyping & System Testing',
    ],
  },
  {
    id: 'talent',
    icon: 'Users',
    title: 'Engineering Talent & Technical Consulting',
    intro: 'Specialized engineering expertise to accelerate your projects.',
    body: 'We help businesses access specialized engineering expertise for product development, technology integration and engineering execution. Our approach provides flexible technical support aligned with project requirements.',
    idealFor: 'Technology companies, OEMs, startups and organizations looking to extend their engineering capabilities.',
    items: [
      'Embedded Systems Engineering Support',
      'PCB Design Engineering',
      'Hardware & Firmware Development',
      'IoT & Automation Engineering',
      'System Integration Support',
      'Technical Consulting & Architecture',
      'R&D and Product Development Support',
    ],
  },
];

export const developmentProcess = [
  'Concept Development & Requirement Analysis',
  'System Architecture & Technical Planning',
  'Electronic Hardware & Circuit Design',
  'PCB Design & Prototype Development',
  'Firmware & Software Development',
  'Mechanical & Enclosure Integration',
  'Testing, Validation & Optimization',
  'Manufacturing & Production Support',
];

export const deliverySteps = [
  { icon: 'Search', title: 'Understand', text: 'Requirement analysis, feasibility assessment and project planning.' },
  { icon: 'PencilRuler', title: 'Engineer', text: 'System architecture, hardware design, PCB engineering and software development.' },
  { icon: 'Layers', title: 'Prototype', text: 'Prototype development, component integration and functional testing.' },
  { icon: 'Factory', title: 'Manufacture', text: 'PCB fabrication, component sourcing, assembly and production support.' },
  { icon: 'Rocket', title: 'Validate & Deploy', text: 'Product testing, system validation, integration and deployment support.' },
];

export const servicesIndustries = [
  'Industrial Electronics', 'Automotive', 'Robotics & Automation', 'Artificial Intelligence', 'IoT & Smart Devices',
  'Energy & Renewables', 'Telecommunications', 'Aerospace & Defence', 'Research & Development', 'Education & Technology',
];

export const serviceOptions = [
  'PCB Design & Manufacturing',
  'PCB Assembly & Component Sourcing',
  'Embedded Systems Engineering',
  'End-to-End Electronic Product Development',
  'IoT, AI & Intelligent Automation',
  'Robotics & Automation Engineering',
  'Engineering Talent & Technical Consulting',
  'Products & Quotation',
  'Infrastructure Solutions',
  'Other',
];

// ---------- Industries ----------
// One list drives the home page tiles and the Industries page (tile i links to /industries#ind-i).
// `services` = which service pages each industry typically draws on.
type Rel = [string, string];
const S = {
  iot: ['IoT, AI & Intelligent Automation', '/services#iot'] as Rel,
  emb: ['Embedded Systems', '/services#embedded'] as Rel,
  pcb: ['PCB Design', '/services#pcb'] as Rel,
  asm: ['PCB Assembly', '/services#pcb'] as Rel,
  prod: ['Product Development', '/services#product'] as Rel,
  light: ['Smart Lighting', '/infrastructure'] as Rel,
};
// `detail` opens under the card on the Industries page: every one is exactly 45 words so the cards stay even (a test checks this).
export const industries: { icon: string; title: string; text: string; detail: string; services: Rel[] }[] = [
  { icon: 'GraduationCap', title: 'Educational Institutes', text: 'Electronics project kits, lab hardware and embedded platforms for teaching and learning.', detail: "We help colleges and training centres give students practical electronics experience. Our team can design lab boards, development kits and sensor modules around your syllabus, supply documentation and sample code, and support faculty during workshops, so theory turns into working hardware that students can test.", services: [S.emb, S.prod] },
  { icon: 'Zap', title: 'Renewable Energy', text: 'Monitoring, control and power electronics for solar and other clean-energy systems.', detail: "Solar and other clean-energy systems depend on electronics that keep working outdoors. We design controller boards, power monitoring circuits and connected sensors that report voltage, current and faults remotely. This helps your team spot problems early, plan maintenance visits and understand how each installation performs.", services: [S.iot, S.light] },
  { icon: 'Car', title: 'Automotive', text: 'Electronic control modules, embedded systems and automotive hardware.', detail: "Vehicle electronics must tolerate heat, vibration and electrical noise. We support control modules, sensor interfaces, lighting drivers and communication boards, from schematic and layout through assembly and testing. Our engineers review designs for protection, component availability and manufacturability before any production boards are finally ordered.", services: [S.emb, S.pcb] },
  { icon: 'Cog', title: 'Industrial Electronics', text: 'Industrial controllers, monitoring systems and automation electronics.', detail: "Factories rely on controllers and monitoring hardware that run for long hours without fuss. We build input and output boards, motor and relay interfaces, data loggers and gateways that connect older machines to modern dashboards, helping your operations team see problems early and act sooner.", services: [S.iot, S.emb] },
  { icon: 'BookOpen', title: 'Student', text: 'Prototype boards and guidance for student and final-year electronics projects.', detail: "If you are building a final-year or personal project, we can help you turn a breadboard idea into a proper circuit board. Share your schematic or concept, and our engineers can review it, guide the layout, assemble prototypes and explain what to improve next time.", services: [S.pcb, S.emb] },
  { icon: 'RadioTower', title: 'Telecommunication', text: 'Communication hardware, connectivity and electronic systems.', detail: "Communication equipment needs careful layout so signals stay clean. We work on interface cards, power sections, radio modules and connectivity boards, paying attention to impedance, grounding and shielding. From early prototypes to repeat production, we help keep your hardware consistent, testable and ready for installation.", services: [S.pcb, S.emb] },
  { icon: 'Wrench', title: 'Hobbyist', text: 'Small-batch PCBs and assembly for makers and personal electronics projects.', detail: "Makers often need just a few good boards rather than thousands. We offer small-quantity fabrication and assembly, help check design files before manufacturing, and suggest easier parts when something is hard to find. Bring your weekend idea, and we will help you finish it well.", services: [S.pcb, S.asm] },
  { icon: 'Cloud', title: 'IoT', text: 'Connected devices, gateways and dashboards that work together.', detail: "Connected products combine hardware, firmware and software that must work together. We design sensor nodes and gateways, add Wi-Fi, Bluetooth, cellular or long-range radio, manage power for battery use and send data to dashboards, so your devices can be monitored and updated from almost anywhere.", services: [S.iot, S.emb] },
  { icon: 'BrainCircuit', title: 'Artificial Intelligence', text: 'Edge hardware and embedded platforms that run intelligent, data-driven applications.', detail: "Running intelligence close to the sensor needs capable, efficient hardware. We design embedded boards that host machine learning models, connect cameras, microphones and other inputs, and manage heat and power. Our team helps you move from laptop experiment to a device that decides on site.", services: [S.iot, S.emb] },
  { icon: 'FlaskConical', title: 'Research & Developments', text: 'Custom hardware and prototypes for laboratories and R&D teams.', detail: "Research teams frequently need hardware that does not exist yet. We turn experimental requirements into custom boards, data acquisition circuits and test fixtures, iterate quickly as findings change, and document each revision carefully, so your scientists can concentrate on results instead of repetitive manual wiring.", services: [S.prod, S.pcb] },
  { icon: 'TrainFront', title: 'Railways', text: 'Rugged electronics and monitoring systems for rail applications.', detail: "Rail environments are demanding, with vibration, dust, temperature swings and long service lives. We design rugged monitoring, signalling support and passenger information electronics with protected inputs and dependable connectors. Careful component selection and testing help your equipment stay serviceable for years and keeps maintenance simple.", services: [S.emb, S.pcb] },
  { icon: 'Plane', title: 'Aerospace', text: 'Precision electronic hardware and embedded systems for aerospace applications.', detail: "Aerospace work rewards precision, traceability and patience. We assist with compact embedded boards, sensor interfaces and ground support electronics, controlling layout, materials and component sourcing closely. Every revision is documented and inspected, giving your engineering team a clear record of what was built and tested.", services: [S.emb, S.pcb] },
  { icon: 'Shield', title: 'Defence', text: 'Reliable embedded electronics for defence applications, with confidentiality by default.', detail: "Defence projects need dependable electronics and strict confidentiality. We develop embedded hardware, communication and monitoring boards with attention to ruggedness, secure handling of design files and controlled access. Non-disclosure agreements can be signed before details are shared, and documentation is prepared to support your approvals.", services: [S.emb, S.prod] },
  { icon: 'Bot', title: 'Robotics', text: 'Embedded controllers, robotic electronics and hardware integration.', detail: "Robots need electronics that sense, decide and move reliably. We design motor drivers, controller boards, sensor interfaces and power distribution, then bring up firmware so everything responds as expected. Whether you are building an arm, a rover or an inspection machine, we integrate everything neatly.", services: [S.emb, S.asm] },
  { icon: 'Pill', title: 'Medical', text: 'Electronic hardware and embedded solutions for healthcare applications.', detail: "Healthcare devices call for careful design and consistent assembly. We support monitoring boards, sensor front ends, handheld instruments and equipment controllers, focusing on low noise, safe power and clear documentation. Our process helps your team prepare for testing and certification activities by the authorised bodies.", services: [S.prod, S.pcb] },
  { icon: 'Cpu', title: 'Consumer Electronics', text: 'Customized electronic products, PCB development and embedded solutions.', detail: "A product that people hold every day has to be small, reliable and affordable to make. We help with industrial constraints, compact board design, battery charging, wireless features and production testing, then support sourcing and assembly so your launch units are all built the same.", services: [S.prod, S.asm] },
  { icon: 'Sprout', title: 'Agriculture & Smart Farming', text: 'Sensor-based monitoring, connected agriculture and intelligent control systems.', detail: "Farms benefit from timely information about soil, water and weather. We design sensor stations, pump and valve controllers and low-power wireless links that work across wide fields. Growers can check readings on a phone, automate irrigation and respond to changes before the crops begin suffering.", services: [S.iot, S.prod] },
  { icon: 'Ruler', title: 'Measurements', text: 'Sensing and instrumentation hardware for measurement and test applications.', detail: "Good measurements start with quiet, stable electronics. We design front-end circuits, signal conditioning, data conversion and display boards for test and instrumentation needs, with attention to grounding, calibration and repeatability. The result is hardware whose readings your users can compare with confidence every single day.", services: [S.emb, S.pcb] },
  { icon: 'Lightbulb', title: 'Lighting', text: 'Intelligent lighting hardware and centralized control, including smart street lighting.', detail: "Modern lighting is about control as much as brightness. We develop LED driver boards, dimming and sensor modules and connected controllers for streets, campuses and buildings. Remote monitoring shows which lamps are working, schedules save energy, and faults can be located without any long searching.", services: [S.light, S.iot] },
  { icon: 'IndianRupee', title: 'Trading', text: 'Component sourcing and BOM support for traders and distributors of electronics.', detail: "Traders and distributors need dependable supply more than anything else. We assist with bill of materials checks, suggest suitable alternates when parts are short, and support assembly of boards you sell onward. Share your list and quantities, and we will review availability and reply clearly.", services: [S.asm, S.pcb] },
];

// ---------- Capabilities ----------
export const capabilities = [
  {
    icon: 'CircuitBoard',
    title: 'PCB Manufacturing Capabilities',
    items: ['Rigid and Flexible PCBs', 'Multilayer PCB Design', 'PCB Prototyping', 'PCB Fabrication', 'PCB Assembly', 'Component Sourcing'],
  },
  {
    icon: 'Cpu',
    title: 'Embedded Engineering Capabilities',
    items: ['Hardware Architecture', 'Schematic Design', 'PCB Development', 'Firmware Engineering', 'Embedded Linux', 'Hardware-Software Integration'],
  },
  {
    icon: 'Rocket',
    title: 'Product Development Capabilities',
    items: ['Concept Development', 'Product Architecture', 'Prototyping', 'Functional Testing', 'Product Validation', 'Production Readiness'],
  },
];

// ---------- Infrastructure ----------
export const streetLightingFeatures = [
  { icon: 'LayoutDashboard', title: 'Centralized lighting management' },
  { icon: 'Signal', title: 'Remote monitoring and control' },
  { icon: 'Activity', title: 'Real-time operational visibility' },
  { icon: 'Lightbulb', title: 'Intelligent lighting management' },
  { icon: 'Network', title: 'Connected infrastructure' },
];

// ---------- Contact ----------
export const audiences = [
  { icon: 'Building2', title: 'For Businesses', text: 'Discuss manufacturing partnerships, OEM requirements and engineering projects.' },
  { icon: 'Rocket', title: 'For Startups & Innovators', text: 'Get support with prototypes, PCB design and product development.' },
  { icon: 'Wrench', title: 'For Engineers', text: 'Explore our products, technical resources and engineering services.' },
];

// Global presence map pins. Coordinates are lon/lat.
// TODO: replace with real offices, partners and representatives.
export const locations: { name: string; type: 'Office' | 'Partner' | 'Representative'; city: string; lon: number; lat: number }[] = [];

export const leadershipRoles = [
  'Founder & CEO',
  'Co-Founder & CTO',
  'Co-Founder & Managing Director',
  'Chief Strategy Officer',
  'Chief Financial Officer',
  'Head of Legal Panel',
];

// ---------- Trust signals ----------
// Every block below is hidden until it has real entries. Use only verifiable facts.
export const trust = {
  // e.g. { value: '250+', label: 'Projects delivered' }, { value: '2019', label: 'Founded' }
  stats: [] as { value: string; label: string }[],
  // Logo files go in src/assets/clients/ (SVG or PNG). Only list clients who have agreed.
  // e.g. { name: 'Acme Robotics', logo: 'acme.svg' }
  clients: [] as { name: string; logo: string }[],
  // Badge files (optional) go in src/assets/certifications/.
  // e.g. { name: 'ISO 9001:2015', description: 'Quality management', logo: 'iso9001.png' }
  certifications: [] as { name: string; description?: string; logo?: string }[],
  // e.g. { quote: '…', name: 'Jane Doe', role: 'CTO, Acme Robotics' }, with permission
  testimonials: [] as { quote: string; name: string; role: string }[],
};
