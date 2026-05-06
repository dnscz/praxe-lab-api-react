import client from './client';

export interface ProductPayload {
  name: string;
  description?: string;
  unit_price: number;
}

export interface ProductsQueryParams {
  'filter[name]'?: string;
  'sort'?: 'name' | '-name' | 'unit_price' | '-unit_price' | 'created_at' | '-created_at';
  'include'?: string;
}

export const productsApi = {
  index: (params?: ProductsQueryParams) =>
    client.get('/v1/products', { params }),

  show: (id: string, params?: { include?: string }) =>
    client.get(`/v1/products/${id}`, { params }),

  store: (data: ProductPayload) =>
    client.post('/v1/products', data),

  update: (id: string, data: ProductPayload) =>
    client.put(`/v1/products/${id}`, data),

  patch: (id: string, data: Partial<ProductPayload>) =>
    client.patch(`/v1/products/${id}`, data),

  destroy: (id: string) =>
    client.delete(`/v1/products/${id}`),
};
