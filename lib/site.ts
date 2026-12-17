export const company = {
  name: "Excel Abrasives Pvt. Ltd.",
  shortName: "Excel Abrasives",
  legalName: "Excel Abrasives Pvt. Ltd.",
  founded: 1997,
  tagline: "Precision abrasives, engineered to the application.",
  description:
    "Excel Abrasives manufactures diamond, CBN, bonded and coated abrasives in Faridabad, India. Single pass honing tools, grinding wheels, cutting discs and surface finishing products for manufacturers who work to tight tolerances.",
  address: {
    line1: "Plot No. 794, Sector-69",
    line2: "IMT Faridabad 121004",
    region: "Haryana, India",
    full: "Plot No. 794, Sector-69, IMT Faridabad 121004, Haryana, India",
    mapQuery: "Plot No. 794, Sector 69, IMT Faridabad, Haryana 121004, India",
  },
  phone: {
    display: "+91 99903 45695",
    href: "tel:+919990345695",
  },
  whatsapp: {
    display: "WhatsApp us",
    href: "https://wa.me/919990345695",
  },
  email: {
    display: "sales@excelabrasive.com",
    href: "mailto:sales@excelabrasive.com",
  },
  hours: "Monday to Saturday, 9:00 – 18:00 IST",
  url: "https://www.excelabrasive.com",
} as const;

export const nav = [
  { label: "Products", href: "/products" },
  { label: "Industries", href: "/#industries" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const heroStats = [
  { value: "1997", label: "Manufacturing since" },
  { value: "13", label: "Product families" },
  { value: "21", label: "OEM partners" },
  { value: "10+", label: "Industries served" },
] as const;

export type Industry = {
  id: string;
  name: string;
  description: string;
  image: string;
  products: string[];
};

export const industries: Industry[] = [
  {
    id: "automotive",
    name: "Automotive",
    description:
      "Cylinder bores, transmission components and engine hardware finished to production tolerances, cycle after cycle.",
    image: "/images/sections/grinding-sparks.jpg",
    products: ["single-pass-honing-tools", "grinding-wheels", "cutting-wheels"],
  },
  {
    id: "aerospace",
    name: "Aerospace",
    description:
      "Actuator bores, hydraulic bodies and structural components where surface integrity is not negotiable.",
    image: "/images/sections/quality.jpg",
    products: ["single-pass-honing-tools", "finish-super-finish-stones"],
  },
  {
    id: "bearings",
    name: "Bearings",
    description:
      "Races and rolling elements ground for roundness, form retention and quiet running at speed.",
    image: "/images/products/grinding-wheels-2.jpg",
    products: ["grinding-wheels", "cbn-diamond-wheels"],
  },
  {
    id: "cutting-tools",
    name: "Cutting tools",
    description:
      "Flutes, edges and inserts ground in hardened steel, carbide and HSS with wheels that hold their form.",
    image: "/images/products/cbn-diamond-wheels.jpg",
    products: ["cbn-diamond-wheels", "mounted-point-wheels"],
  },
  {
    id: "hydraulics",
    name: "Hydraulics",
    description:
      "Cylinder barrels and rod bores honed straight, round and on size in a single pass.",
    image: "/images/products/single-pass-honing-tools.jpg",
    products: ["single-pass-honing-tools", "finish-super-finish-stones"],
  },
  {
    id: "pharmaceutical",
    name: "Pharmaceutical",
    description:
      "Needle cutting and burr-free deburring on thin-wall tubing, at the precision the process demands.",
    image: "/images/products/cutting-wheels-alt.jpg",
    products: ["cutting-wheels", "dcd-wheels"],
  },
  {
    id: "stone",
    name: "Stone & construction",
    description:
      "Granite, concrete, glass and ceramic cut with diamond blades and cup wheels built for the site.",
    image: "/images/products/diamond-cutters.jpg",
    products: ["diamond-cutters", "dcd-wheels"],
  },
  {
    id: "fabrication",
    name: "Metal fabrication",
    description:
      "Weld removal, blending and finishing on stainless, mild steel and aluminium without heat discolouration.",
    image: "/images/sections/hero-sparks.jpg",
    products: ["flap-disc-wheels", "non-woven-wheels", "velcro-psa-disc"],
  },
  {
    id: "woodworking",
    name: "Woodworking",
    description:
      "Sanding, levelling and finishing across solid wood, plywood and coated panels.",
    image: "/images/variants/paper-velcro-disc.png",
    products: ["velcro-psa-disc", "diamond-cutters"],
  },
  {
    id: "restoration",
    name: "Restoration & finishing",
    description:
      "Hand polishing and surface refinement for jewellery, metalwork and delicate restoration.",
    image: "/images/products/polishing-stick.jpg",
    products: ["polishing-stick", "non-woven-wheels"],
  },
];

export const differentiators = [
  {
    index: "01",
    title: "Specified, not sold off the shelf",
    body: "Your material, machine and finish target define the grain, grit, bond and geometry. We build the tool around the application, then prove it on your line.",
  },
  {
    index: "02",
    title: "Bond systems developed in-house",
    body: "Our special bond formulations are engineered for cool cutting, form retention and wheel life, including the EXCEL bond range for centreless grinding.",
  },
  {
    index: "03",
    title: "Consistency, batch after batch",
    body: "Mix control and traceability on every batch, so the wheel that performs today performs the same way next quarter.",
  },
  {
    index: "04",
    title: "Engineers on the line",
    body: "Send a drawing, a sample or a problem. Our application engineers answer with a specification and a trial plan, not a catalogue page.",
  },
] as const;

export const processSteps = [
  {
    index: "01",
    title: "Brief",
    body: "Share the part, material, machine and finish target. A drawing or a sample is enough to start.",
  },
  {
    index: "02",
    title: "Specify",
    body: "Our engineers select grain, grit, bond and geometry, and confirm the specification against your process.",
  },
  {
    index: "03",
    title: "Sample",
    body: "We produce trial tools so the cycle time and surface finish can be proven on your own equipment.",
  },
  {
    index: "04",
    title: "Produce",
    body: "Batch manufacturing with mix control and traceability, packed and dispatched from Faridabad.",
  },
  {
    index: "05",
    title: "Support",
    body: "Application support and reorders as your process evolves, from a single tool to an annual contract.",
  },
] as const;

export const testimonials = [
  {
    quote:
      "DCD wheels' self-sharpening design and reduced vibration let us grind faster, with less downtime for wheel changes. Output went up by 20%.",
    name: "Paramjeet Tanwar",
    context: "On DCD wheels",
  },
  {
    quote:
      "The precision engineering and customer-centric approach make them a reliable partner. Their single pass honing tools have become indispensable in our operations.",
    name: "Manish Gupta",
    context: "On single pass honing",
  },
  {
    quote:
      "I used to struggle to hold an edge with standard sharpening stones. The CBN diamond wheels' abrasiveness and lifespan have been a revelation.",
    name: "Gorav Garg",
    context: "On CBN diamond wheels",
  },
  {
    quote:
      "Incredibly durable and consistent, even under heavy usage. Whether I am sharpening tools or shaping metal, the wheels deliver every time.",
    name: "Deepak Dabas",
    context: "On grinding wheels",
  },
] as const;

const partnerNames = [
  "Bajaj",
  "ABC — A division of Timken India",
  "Suzuki",
  "Abel",
  "AMBX",
  "Yantra India",
  "HMT Machine Tools",
  "Menon Pistons",
  "New Allenberry Works",
  "SAIL",
  "HAL",
  "HVD",
  "BHEL",
  "Shriram",
  "NBC Bearings — CK Birla Group",
  "Sietz",
  "Hero",
  "AIS",
  "NRB Bearings",
  "Ingersoll Rand",
  "NCC",
] as const;

export const partnerLogos = partnerNames.map((name, i) => ({
  src: `/images/partners/partner-${String(i + 1).padStart(2, "0")}.png`,
  alt: name,
}));

export const values = [
  {
    index: "01",
    title: "Precision as a process",
    body: "Tolerances are held by control, not by luck: specified grain, controlled mix, inspected batches.",
  },
  {
    index: "02",
    title: "Engineering before selling",
    body: "We would rather specify the right tool than ship the nearest one. The recommendation starts with your application.",
  },
  {
    index: "03",
    title: "Partnership over transactions",
    body: "Many of our customers have run Excel tools for years, across multiple plants and product lines.",
  },
] as const;
