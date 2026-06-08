export type Category = 
  | '3D Printing Parts' 
  | 'VMC Machining Parts' 
  | '3D Machine' 
  | 'VMC Machine'
  | 'Filament Shop';

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  description: string;
  imageUrl: string;
  imageUrls?: string[];
  status?: string;
  variants?: string[];
  stock?: number;
  specifications?: Record<string, string>;
}

export interface Order {
  id?: string;
  customer_name: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  country: string;
  product_name: string;
  product_id?: string;
  quantity: number;
  total_price?: number;
  notes?: string;
  status: 'pending' | 'shipped' | 'delivered' | 'cancelled';
  created_at?: string;
}

export interface CustomOrder {
  id: string;
  order_id: string;
  name: string;
  email_reference: string;
  secure_line: string;
  service_tier: string;
  material_grade: string;
  unit_quantity: number;
  technical_brief?: string;
  file_urls: string[];
  payment_id?: string;
  advance_amount?: number;
  status: 'pending' | 'analyzing' | 'quoted' | 'printing' | 'machining' | 'shipped' | 'delivered';
  created_at: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}
