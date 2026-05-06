import client from './client';
import type { OrderStatus } from '../types';

export interface OrderProductItem {
  product_id: string;
  quantity: number;
}

export interface OrderPayload {
  customer_name: string;
  customer_ico?: string;
  customer_dic?: string;
  contact_email: string;
  contact_phone?: string;
  address_line_1: string;
  address_line_2?: string;
  address_city: string;
  address_country: string;
  address_zip: string;
  products: OrderProductItem[];
}

export interface OrdersQueryParams {
  'filter[customer_name]'?: string;
  'filter[status]'?: OrderStatus;
  'filter[contact_email]'?: string;
  'sort'?: 'created_at' | '-created_at' | 'total_price' | '-total_price' | 'customer_name' | '-customer_name';
  'include'?: string;
}

export const ordersApi = {
  index: (params?: OrdersQueryParams) =>
    client.get('/v1/orders', { params }),

  show: (id: string, params?: { include?: string }) =>
    client.get(`/v1/orders/${id}`, { params }),

  store: (data: OrderPayload) =>
    client.post('/v1/orders', data),

  update: (id: string, data: OrderPayload) =>
    client.put(`/v1/orders/${id}`, data),

  destroy: (id: string) =>
    client.delete(`/v1/orders/${id}`),
};
