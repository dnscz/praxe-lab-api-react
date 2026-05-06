import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Trash2, ShoppingCart } from 'lucide-react';
import { ordersApi } from '../api/orders';
import { productsApi } from '../api/products';
import type { Order, Product } from '../types';
import { Button, Input, Card, EmptyState, ConfirmDialog, StatusBadge, Skeleton, Modal } from '../components/ui';
import toast from 'react-hot-toast';
import { OrderForm } from '../components/OrderForm';

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteOrder, setDeleteOrder] = useState<Order | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    Promise.all([ordersApi.index(), productsApi.index()])
      .then(([o, p]) => { setOrders(o.data.data); setProducts(p.data.data); })
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const filtered = orders.filter(o =>
    o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
    o.contact_email.toLowerCase().includes(search.toLowerCase()) ||
    o.status.includes(search.toLowerCase())
  );

  const handleCreate = async (data: any) => {
    setSaving(true);
    try {
      await ordersApi.store(data);
      toast.success('Order created');
      setCreateOpen(false);
      load();
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteOrder) return;
    setDeleting(true);
    try {
      await ordersApi.destroy(deleteOrder.id);
      toast.success('Order deleted');
      setDeleteOrder(null);
      load();
    } finally { setDeleting(false); }
  };

  return (
    <div className="p-8 animate-fadeIn">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-1">Sales</p>
          <h1 className="font-display text-3xl font-bold text-text-primary">Orders</h1>
        </div>
        <Button icon={<Plus size={15} />} onClick={() => setCreateOpen(true)}>New order</Button>
      </div>

      <div className="mb-5">
        <Input placeholder="Search by customer, email or status..." value={search} onChange={e => setSearch(e.target.value)} icon={<Search size={14} />} />
      </div>

      <Card>
        {loading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="px-6 py-4 flex items-center gap-4">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-48 ml-2" />
                <Skeleton className="h-5 w-20 ml-auto" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={<ShoppingCart size={48} />} title="No orders found" description={search ? 'Try a different search' : 'Create your first order to get started'} action={<Button icon={<Plus size={14} />} size="sm" onClick={() => setCreateOpen(true)}>New order</Button>} />
        ) : (
          <>
            <div className="grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 px-6 py-3 border-b border-border">
              {['Customer', 'Email', 'Status', 'Total', ''].map(h => (
                <span key={h} className="text-[10px] font-mono uppercase tracking-widest text-text-muted">{h}</span>
              ))}
            </div>
            <div className="divide-y divide-border">
              {filtered.map(order => (
                <div key={order.id} className="grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 items-center px-6 py-4 hover:bg-surface-2 transition-colors group">
                  <Link to={`/orders/${order.id}`} className="font-medium text-sm text-text-primary group-hover:text-accent transition-colors truncate">
                    {order.customer_name}
                  </Link>
                  <span className="text-sm text-text-muted truncate font-mono">{order.contact_email}</span>
                  <StatusBadge status={order.status} />
                  <span className="text-sm font-mono font-semibold text-text-primary">${parseFloat(order.total_price).toFixed(2)}</span>
                  <button onClick={() => setDeleteOrder(order)} className="p-1.5 rounded text-text-muted hover:text-red-400 hover:bg-red-400/10 transition-colors opacity-0 group-hover:opacity-100">
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Order">
        <OrderForm products={products} onSubmit={handleCreate} loading={saving} />
      </Modal>

      <ConfirmDialog open={!!deleteOrder} onClose={() => setDeleteOrder(null)} onConfirm={handleDelete} title="Delete order" message={`Delete order for "${deleteOrder?.customer_name}"?`} loading={deleting} />
    </div>
  );
}
