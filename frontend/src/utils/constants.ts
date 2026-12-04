export const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '917358549554';
export const WHATSAPP_DEFAULT_MESSAGE =
  'Hello JM INTERIOR, I would like to enquire about your interior design services.';

export function getWhatsAppUrl(customMessage?: string): string {
  const msg = encodeURIComponent(customMessage || WHATSAPP_DEFAULT_MESSAGE);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
}

export const SUPPORTED_STATES = [
  'Tamil Nadu',
  'Karnataka',
  'Kerala',
] as const;

export const SUPPORTED_CITIES_BY_STATE: Record<string, string[]> = {
  'Tamil Nadu': [
    'Chennai',
    'Coimbatore',
    'Madurai',
    'Tiruchirappalli',
    'Salem',
    'Tirunelveli',
    'Erode',
    'Vellore',
    'Thoothukudi',
    'Thanjavur',
    'Hosur',
    'Other (Tamil Nadu)',
  ],
  Karnataka: ['Bengaluru', 'Bangalore'],
  Kerala: [
    'Kochi',
    'Thiruvananthapuram',
    'Kozhikode',
    'Thrissur',
    'Kollam',
    'Kannur',
    'Palakkad',
    'Alappuzha',
    'Kottayam',
    'Other (Kerala)',
  ],
};

export const APPOINTMENT_TIME_SLOTS = [
  '10:00 AM',
  '11:30 AM',
  '01:00 PM',
  '03:00 PM',
  '04:30 PM',
  '06:00 PM',
];

export const DEFAULT_CATEGORIES = [
  { categoryId: 'interior-design', categoryName: 'Interior Design', description: 'Complete end-to-end residential and commercial interior architecture.' },
  { categoryId: 'modular-kitchen', categoryName: 'Modular Kitchen', description: 'Ergonomic, moisture-resistant modular kitchens with German hardware.' },
  { categoryId: 'living-hall', categoryName: 'Living Hall', description: 'Warm, inviting living spaces with custom TV units and false ceilings.' },
  { categoryId: 'bedroom', categoryName: 'Bedroom', description: 'Serene master and guest bedrooms with bespoke beds and lighting.' },
  { categoryId: 'office-interior', categoryName: 'Office Interior', description: 'Productive, modern workspaces tailored to your brand identity.' },
  { categoryId: 'custom-furniture', categoryName: 'Custom Furniture', description: 'Handcrafted solid wood dining tables, sofas, and accent pieces.' },
  { categoryId: 'wardrobes', categoryName: 'Wardrobes', description: 'Floor-to-ceiling sliding and hinged wardrobes with smart organizers.' },
  { categoryId: 'other-interior-works', categoryName: 'Other Interior Works', description: 'False ceiling, lighting, wall panelling, and turnkey renovations.' },
];

export const COUNTRY_CODES = [
  { code: '+91', label: 'India (+91)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+1', label: 'USA/Canada (+1)' },
  { code: '+44', label: 'UK (+44)' },
];
