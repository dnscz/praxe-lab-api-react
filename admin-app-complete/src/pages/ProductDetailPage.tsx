import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { productsApi } from '../api/products';
import type { ProductPayload } from '../api/products';
import type { Product } from '../types';
import { Button, Card, Modal, ConfirmDialog, Skeleton } from '../components/ui';
import toast from 'react-hot-toast';

function ProductForm({ initial, onSubmit, loading }: { initial?: Partial<ProductPayload>; onSubmit: (data: ProductPayload) => Promise<void>; loading: boolean }) {
  const [form, setForm] = useState({ name: initial?.name || '', description: initial?.description || '', unit_price: initial?.unit_price ?? '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    try {
      await onSubmit({ name: form.name, description: form.description || undefined, unit_price: parseFloat(String(form.unit_price)) });
    } catch (err: any) {
      const d = err.response?.data;
      if (d?.errors) setErrors(Object.fromEntries(Object.entries(d.errors).map(([k, v]) => [k, (v as string[])[0]])));
      else toast.error(d?.message || 'An error occurred');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-mono text-text-secondary uppercase tracking-wider">Name</label>
        <input className="bg-surface-2 border border-border text-text-primary text-sm rounded-md px-3 py-2.5 focus:outline-none focus:border-accent/50 transition-all" value={form.name} onChange={set('name')} required />
        {errors.name && <p className="text-xs text-red-400 font-mono">{errors.name}</p>}
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-mono text-text-secondary uppercase tracking-wider">Description</label>
        <textarea className="bg-surface-2 border border-border text-text-primary text-sm rounded-md px-3 py-2.5 focus:outline-none focus:border-accent/50 transition-all resize-none" rows={3} value={form.description} onChange={set('description')} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-mono text-text-secondary uppercase tracking-wider">Unit Price</label>
        <input type="number" step="0.01" min="0" className="bg-surface-2 border border-border text-text-primary text-sm rounded-md px-3 py-2.5 focus:outline-none focus:border-accent/50 transition-all" value={form.unit_price} onChange={set('unit_price')} required />
        {errors.unit_price && <p className="text-xs text-red-400 font-mono">{errors.unit_price}</p>}
      </div>
      <div className="flex justify-end pt-2"><Button type="submit" loading={loading}>Save</Button></div>
    </form>
  );
}

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    productsApi.show(id).then(r => setProduct(r.data.data)).catch(() => toast.error('Product not found')).finally(() => setLoading(false));
  }, [id]);

  const handleEdit = async (data: ProductPayload) => {
    if (!id) return;
    setSaving(true);
    try {
      const r = await productsApi.update(id, data);
      setProduct(r.data.data);
      toast.success('Product updated');
      setEditOpen(false);
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await productsApi.destroy(id);
      toast.success('Product deleted');
      navigate('/products');
    } finally { setDeleting(false); }
  };

  return (
    <div className="p-8 animate-fadeIn">
      <Link to="/products" className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors text-sm mb-8">
        <ArrowLeft size={14} /> Products
      </Link>

      {loading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
      ) : !product ? (
        <p className="text-text-muted">Product not found</p>
      ) : (
        <>
          <div className="flex items-start justify-between mb-8">
            <div>
              <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-1">Product</p>
              <h1 className="font-display text-3xl font-bold text-text-primary">{product.name}</h1>
              {product.description && <p className="text-text-secondary mt-2 max-w-xl">{product.description}</p>}
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" icon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>Edit</Button>
              <Button variant="danger" icon={<Trash2 size={14} />} onClick={() => setDeleteOpen(true)}>Delete</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-5">
              <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-2">Unit Price</p>
              <p className="font-display text-3xl font-bold text-accent">${parseFloat(product.unit_price).toFixed(2)}</p>
            </Card>
            <Card className="p-5">
              <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-2">Created by</p>
              <p className="font-medium text-text-primary">{product.created_by ? `${product.created_by.first_name} ${product.created_by.last_name}` : '—'}</p>
              {product.created_by && <p className="text-xs text-text-muted font-mono mt-0.5">{product.created_by.email}</p>}
            </Card>
            <Card className="p-5">
              <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-2">Last updated</p>
              <p className="font-medium text-text-primary">{new Date(product.updated_at).toLocaleDateString()}</p>
              <p className="text-xs text-text-muted font-mono mt-0.5">{new Date(product.updated_at).toLocaleTimeString()}</p>
            </Card>
          </div>

          <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Product">
            <ProductForm initial={{ name: product.name, description: product.description || '', unit_price: parseFloat(product.unit_price) }} onSubmit={handleEdit} loading={saving} />
          </Modal>

          <ConfirmDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete product" message={`Delete "${product.name}"? This cannot be undone.`} loading={deleting} />
        </>
      )}
    </div>
  );
}
