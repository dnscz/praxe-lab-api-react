import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { Product } from '../types';
import { Input, Button, Select } from './ui';
import toast from 'react-hot-toast';

interface OrderFormData {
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
  products: { product_id: string; quantity: number }[];
}

interface Props {
  initial?: Partial<OrderFormData>;
  products: Product[];
  onSubmit: (data: OrderFormData) => Promise<void>;
  loading: boolean;
}

export function OrderForm({ initial, products, onSubmit, loading }: Props) {
  const [form, setForm] = useState<OrderFormData>({
    customer_name: initial?.customer_name || '',
    customer_ico: initial?.customer_ico || '',
    customer_dic: initial?.customer_dic || '',
    contact_email: initial?.contact_email || '',
    contact_phone: initial?.contact_phone || '',
    address_line_1: initial?.address_line_1 || '',
    address_line_2: initial?.address_line_2 || '',
    address_city: initial?.address_city || '',
    address_country: initial?.address_country || '',
    address_zip: initial?.address_zip || '',
    products: initial?.products || [{ product_id: '', quantity: 1 }],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (k: keyof OrderFormData) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const setProductItem = (idx: number, key: 'product_id' | 'quantity', value: string) => {
    setForm(f => {
      const p = [...f.products];
      p[idx] = { ...p[idx], [key]: key === 'quantity' ? parseInt(value) || 1 : value };
      return { ...f, products: p };
    });
  };

  const addProduct = () => setForm(f => ({ ...f, products: [...f.products, { product_id: '', quantity: 1 }] }));
  const removeProduct = (idx: number) => setForm(f => ({ ...f, products: f.products.filter((_, i) => i !== idx) }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    if (form.products.some(p => !p.product_id)) { toast.error('Please select a product for all items'); return; }
    try {
      await onSubmit(form);
    } catch (err: any) {
      const d = err.response?.data;
      if (d?.errors) setErrors(Object.fromEntries(Object.entries(d.errors).map(([k, v]) => [k, (v as string[])[0]])));
      else toast.error(d?.message || 'An error occurred');
    }
  };

  const productOptions = [{ value: '', label: 'Select a product...' }, ...products.map(p => ({ value: p.id, label: `${p.name} — $${parseFloat(p.unit_price).toFixed(2)}` }))];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Customer info */}
      <div>
        <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-3">Customer info</p>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Name" placeholder="Company or person name" value={form.customer_name} onChange={set('customer_name')} error={errors.customer_name} required />
          <Input label="Email" type="email" placeholder="contact@company.com" value={form.contact_email} onChange={set('contact_email')} error={errors.contact_email} required />
          <Input label="Phone" placeholder="+1 000 000 0000" value={form.contact_phone} onChange={set('contact_phone')} error={errors.contact_phone} />
          <Input label="ICO" placeholder="Business ID" value={form.customer_ico} onChange={set('customer_ico')} error={errors.customer_ico} />
          <Input label="DIC" placeholder="Tax ID" value={form.customer_dic} onChange={set('customer_dic')} error={errors.customer_dic} />
        </div>
      </div>

      {/* Address */}
      <div>
        <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-3">Delivery address</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2"><Input label="Address line 1" placeholder="Street and number" value={form.address_line_1} onChange={set('address_line_1')} error={errors.address_line_1} required /></div>
          <div className="col-span-2"><Input label="Address line 2" placeholder="Suite, apt, floor..." value={form.address_line_2} onChange={set('address_line_2')} /></div>
          <Input label="City" placeholder="City" value={form.address_city} onChange={set('address_city')} error={errors.address_city} required />
          <Input label="ZIP" placeholder="ZIP code" value={form.address_zip} onChange={set('address_zip')} error={errors.address_zip} required />
          <div className="col-span-2"><Input label="Country" placeholder="Country" value={form.address_country} onChange={set('address_country')} error={errors.address_country} required /></div>
        </div>
      </div>

      {/* Products */}
      <div>
        <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-3">Products</p>
        <div className="flex flex-col gap-2">
          {form.products.map((item, idx) => (
            <div key={idx} className="flex gap-2 items-end">
              <div className="flex-1">
                <Select label={idx === 0 ? 'Product' : ''} options={productOptions} value={item.product_id} onChange={e => setProductItem(idx, 'product_id', e.target.value)} />
              </div>
              <div className="w-24">
                <Input label={idx === 0 ? 'Qty' : ''} type="number" min="1" value={item.quantity} onChange={e => setProductItem(idx, 'quantity', e.target.value)} />
              </div>
              {form.products.length > 1 && (
                <button type="button" onClick={() => removeProduct(idx)} className="p-2.5 mb-0 text-text-muted hover:text-red-400 hover:bg-red-400/10 rounded-md transition-colors flex-shrink-0">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
          <button type="button" onClick={addProduct} className="flex items-center gap-2 text-sm text-text-muted hover:text-accent transition-colors mt-1">
            <Plus size={14} /> Add product
          </button>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2 border-t border-border">
        <Button type="submit" loading={loading}>Save order</Button>
      </div>
    </form>
  );
}
