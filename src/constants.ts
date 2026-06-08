import { Product, FAQItem } from './types';

export const STORE_NAME = "LAYERFABIX";

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-3d-1",
    name: "Custom PETG Prototyping Core",
    price: 750,
    category: "3D Printing Parts",
    description: "Highly durable, thermal resistant PETG custom prototyping module, calibrated for engineering loads and high stress applications.",
    imageUrl: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=800&auto=format&fit=crop",
    imageUrls: ["https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=800&auto=format&fit=crop"],
    variants: ["Custom Spec A", "Standard Core"],
    stock: 45
  },
  {
    id: "prod-3d-2",
    name: "High-Temp Carbon PLA Spindle Mount",
    price: 1200,
    category: "3D Printing Parts",
    description: "Carbon fiber reinforced PLA spindle mount designed for exceptional rigidity, vibration dampening, and high thermal endurance.",
    imageUrl: "https://images.unsplash.com/photo-1537462715879-360eeb61a0bc?q=80&w=800&auto=format&fit=crop",
    imageUrls: ["https://images.unsplash.com/photo-1537462715879-360eeb61a0bc?q=80&w=800&auto=format&fit=crop"],
    variants: ["52mm Diameter", "65mm Diameter", "80mm Diameter"],
    stock: 28
  },
  {
    id: "prod-vmc-1",
    name: "6061-T6 Aluminum Adapter Plate",
    price: 3400,
    category: "VMC Machining Parts",
    description: "Precision CNC milled 6061-T6 aerospace-grade aluminum adapter plate. Features micro-finished locating surfaces and tapped mounting holes.",
    imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=800&auto=format&fit=crop",
    imageUrls: ["https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=800&auto=format&fit=crop"],
    variants: ["Standard Layout", "Expanded Hub"],
    stock: 15
  },
  {
    id: "prod-mach-1",
    name: "LayerFabix Core-XY Pro-Print 3D Printer",
    price: 84000,
    category: "3D Machine",
    description: "Industrial grade Core-XY structure 3D printer with active chamber heating, ultra-fast linear rails, and multi-material feed system.",
    imageUrl: "https://images.unsplash.com/photo-1563784462041-5f97ac9523dd?q=80&w=800&auto=format&fit=crop",
    imageUrls: ["https://images.unsplash.com/photo-1563784462041-5f97ac9523dd?q=80&w=800&auto=format&fit=crop"],
    variants: ["Single Extruder", "Dual Extruder Module"],
    stock: 5
  },
  {
    id: "prod-vmcm-1",
    name: "Precision V4 Desktop Milling Module",
    price: 185000,
    category: "VMC Machine",
    description: "Ultra-compact high-precision 4-axis desktop vertical machining center, optimized for prototyping billet aluminum, brass, and technical plastics.",
    imageUrl: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?q=80&w=800&auto=format&fit=crop",
    imageUrls: ["https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?q=80&w=800&auto=format&fit=crop"],
    variants: ["Air-cooled Spindle", "Liquid-cooled High Speed Spindle"],
    stock: 3
  },
  {
    id: "prod-fil-1",
    name: "Ultrafuse Carbon Fiber Filled PA6 750g",
    price: 4800,
    category: "Filament Shop",
    description: "Premium abrasive filament combining polyamides with high performance carbon fiber, yielding industrial-strength ready-to-use parts.",
    imageUrl: "https://images.unsplash.com/photo-1615840287214-7fe58a8b66d5?q=80&w=800&auto=format&fit=crop",
    imageUrls: ["https://images.unsplash.com/photo-1615840287214-7fe58a8b66d5?q=80&w=800&auto=format&fit=crop"],
    variants: ["1.75mm diameter"],
    stock: 50
  }
];

export const FAQS: FAQItem[] = [
  {
    question: "What is your typical turnaround time for custom 3D printed parts?",
    answer: "Most custom prints are completed within 3-5 business days. Complex geometries or high-volume orders may take longer, which we will confirm during order verification."
  },
  {
    question: "Do you ship internationally?",
    answer: "Currently, we operate on a Cash on Delivery (COD) basis focused on regional deliveries. For international inquiries, please contact our support team directly for custom logistics arrangements."
  },
  {
    question: "Can I provide my own CAD models for VMC machining?",
    answer: "Absolutely! We accept STEP, IGES, and SolidWorks files. Our engineers will review your files to ensure they are optimized for our VMC processes before production begins."
  }
];
