import type { Product } from './../types';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Package } from 'lucide-react';
import { productsApi } from '../api/products';
import type { ProductPayload } from '../api/products';
import { Button, Input, Textarea, Modal, Card, EmptyState, ConfirmDialog, Skeleton } from '../components/ui';
import toast from 'react-hot-toast';

function ProductForm({ initial, onSubmit, loading }: {
  initial?: Partial<ProductPayload>;
  onSubmit: (data: ProductPayload) => Promise<void>;
  loading: boolean;
}) {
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
      <Input label="Name" placeholder="Product name" value={form.name} onChange={set('name')} error={errors.name} required />
      <Textarea label="Description" placeholder="Optional description..." value={form.description} onChange={set('description')} error={errors.description} />
      <Input label="Unit price" type="number" step="0.01" min="0" placeholder="0.00" value={form.unit_price} onChange={set('unit_price')} error={errors.unit_price} required />
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" loading={loading}>Save product</Button>
      </div>
    </form>
  );
}

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = () => productsApi.index().then(r => setProducts(r.data.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.description?.toLowerCase().includes(search.toLowerCase()));

  const handleCreate = async (data: ProductPayload) => {
    setSaving(true);
    try {
      await productsApi.store(data);
      toast.success('Product created');
      setCreateOpen(false);
      load();
    } finally { setSaving(false); }
  };

  const handleEdit = async (data: ProductPayload) => {
    if (!editProduct) return;
    setSaving(true);
    try {
      await productsApi.update(editProduct.id, data);
      toast.success('Product updated');
      setEditProduct(null);
      load();
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteProduct) return;
    setDeleting(true);
    try {
      await productsApi.destroy(deleteProduct.id);
      toast.success('Product deleted');
      setDeleteProduct(null);
      load();
    } finally { setDeleting(false); }
  };

  return (
    <div className="p-8 animate-fadeIn">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-1">Catalog</p>
          <h1 className="font-display text-3xl font-bold text-text-primary">Products</h1>
        </div>
        <Button icon={<Plus size={15} />} onClick={() => setCreateOpen(true)}>New product</Button>
      </div>

      <div className="mb-5">
        <Input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} icon={<Search size={14} />} />
      </div>

      <Card>
        {loading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="px-6 py-4 flex items-center gap-4">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-64 ml-2" />
                <Skeleton className="h-4 w-20 ml-auto" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={<Package size={48} />} title="No products found" description={search ? 'Try a different search term' : 'Create your first product to get started'} action={<Button icon={<Plus size={14} />} size="sm" onClick={() => setCreateOpen(true)}>New product</Button>} />
        ) : (
          <>
            <div className="grid grid-cols-[1fr_2fr_auto_auto] gap-4 px-6 py-3 border-b border-border">
              {['Name', 'Description', 'Price', ''].map(h => (
                <span key={h} className="text-[10px] font-mono uppercase tracking-widest text-text-muted">{h}</span>
              ))}
            </div>
            <div className="divide-y divide-border">
              {filtered.map(product => (
                <div key={product.id} className="grid grid-cols-[1fr_2fr_auto_auto] gap-4 items-center px-6 py-4 hover:bg-surface-2 transition-colors group">
                  <Link to={`/products/${product.id}`} className="font-medium text-sm text-text-primary group-hover:text-accent transition-colors truncate">
                    {product.name}
                  </Link>
                  <span className="text-sm text-text-muted truncate">{product.description || '—'}</span>
                  <span className="text-sm font-mono font-semibold text-accent">${parseFloat(product.unit_price).toFixed(2)}</span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setEditProduct(product)} className="p-1.5 rounded text-text-muted hover:text-text-primary hover:bg-surface-3 transition-colors">
                      <Pencil size={13} />
                    </button>
                    <button onClick={() => setDeleteProduct(product)} className="p-1.5 rounded text-text-muted hover:text-red-400 hover:bg-red-400/10 transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Product">
        <ProductForm onSubmit={handleCreate} loading={saving} />
      </Modal>

      <Modal open={!!editProduct} onClose={() => setEditProduct(null)} title="Edit Product">
        {editProduct && (
          <ProductForm initial={{ name: editProduct.name, description: editProduct.description || '', unit_price: parseFloat(editProduct.unit_price) }} onSubmit={handleEdit} loading={saving} />
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteProduct}
        onClose={() => setDeleteProduct(null)}
        onConfirm={handleDelete}
        title="Delete product"
        message={`Are you sure you want to delete "${deleteProduct?.name}"? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
}
