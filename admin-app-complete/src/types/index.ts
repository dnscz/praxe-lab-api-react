export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  unit_price: string;
  created_by?: User;
  created_at: string;
  updated_at: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderProduct {
  id: string;
  product_id: string;
  name: string;
  description: string | null;
  unit_price: string;
  quantity: string;
  line_total: string;
}

export interface Order {
  id: string;
  created_by?: User;
  status: OrderStatus;
  customer_name: string;
  customer_ico: string | null;
  customer_dic: string | null;
  contact_email: string;
  contact_phone: string | null;
  address_line_1: string;
  address_line_2: string | null;
  address_city: string;
  address_country: string;
  address_zip: string;
  total_price: string;
  items?: OrderProduct[];
}
