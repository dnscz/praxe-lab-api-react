import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { ordersApi } from '../api/orders';
import { productsApi } from '../api/products';
import type { Order, Product } from '../types';
import { Button, Card, Modal, ConfirmDialog, StatusBadge, Skeleton } from '../components/ui';
import { OrderForm } from '../components/OrderForm';
import toast from 'react-hot-toast';

export function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    if (!id) return;
    Promise.all([ordersApi.show(id), productsApi.index()])
      .then(([o, p]) => { setOrder(o.data.data); setProducts(p.data.data); })
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [id]);

  const handleEdit = async (data: any) => {
    if (!id) return;
    setSaving(true);
    try {
      const r = await ordersApi.update(id, data);
      setOrder(r.data.data);
      toast.success('Order updated');
      setEditOpen(false);
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await ordersApi.destroy(id);
      toast.success('Order deleted');
      navigate('/orders');
    } finally { setDeleting(false); }
  };

  return (
    <div className="p-8 animate-fadeIn">
      <Link to="/orders" className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors text-sm mb-8">
        <ArrowLeft size={14} /> Orders
      </Link>

      {loading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-48" />
        </div>
      ) : !order ? (
        <p className="text-text-muted">Order not found</p>
      ) : (
        <>
          <div className="flex items-start justify-between mb-8">
            <div>
              <p className="text-text-muted text-xs font-mono uppercase tracking-widest mb-1">Order</p>
              <h1 className="font-display text-3xl font-bold text-text-primary">{order.customer_name}</h1>
              <div className="flex items-center gap-3 mt-2">
                <StatusBadge status={order.status} />
                <span className="text-text-muted text-sm font-mono">{order.contact_email}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" icon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>Edit</Button>
              <Button variant="danger" icon={<Trash2 size={14} />} onClick={() => setDeleteOpen(true)}>Delete</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Order items */}
            <div className="lg:col-span-2">
              <Card>
                <div className="px-5 py-4 border-b border-border">
                  <h2 className="font-display font-semibold text-text-primary">Order Items</h2>
                </div>
                {order.items && order.items.length > 0 ? (
                  <>
                    <div className="divide-y divide-border">
                      {order.items.map(item => (
                        <div key={item.id} className="px-5 py-4 flex items-center justify-between">
                          <div>
                            <p className="font-medium text-sm text-text-primary">{item.name}</p>
                            {item.description && <p className="text-xs text-text-muted mt-0.5 line-clamp-1">{item.description}</p>}
                            <p className="text-xs text-text-muted font-mono mt-1">
                              ${parseFloat(item.unit_price).toFixed(2)} × {item.quantity}
                            </p>
                          </div>
                          <span className="font-mono font-semibold text-accent">${parseFloat(item.line_total).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="px-5 py-4 border-t border-border flex justify-between items-center">
                      <span className="text-sm font-medium text-text-secondary">Total</span>
                      <span className="font-display font-bold text-xl text-accent">${parseFloat(order.total_price).toFixed(2)}</span>
                    </div>
                  </>
                ) : (
                  <p className="text-text-muted text-sm text-center py-8">No items</p>
                )}
              </Card>
            </div>

            {/* Details */}
            <div className="flex flex-col gap-4">
              <Card className="p-5">
                <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-3">Delivery address</p>
                <div className="flex flex-col gap-0.5 text-sm">
                  <span className="text-text-primary">{order.address_line_1}</span>
                  {order.address_line_2 && <span className="text-text-primary">{order.address_line_2}</span>}
                  <span className="text-text-primary">{order.address_city}, {order.address_zip}</span>
                  <span className="text-text-primary">{order.address_country}</span>
                </div>
              </Card>

              <Card className="p-5">
                <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-3">Contact</p>
                <div className="flex flex-col gap-1 text-sm">
                  <span className="text-text-primary font-mono">{order.contact_email}</span>
                  {order.contact_phone && <span className="text-text-secondary font-mono">{order.contact_phone}</span>}
                </div>
              </Card>

              {(order.customer_ico || order.customer_dic) && (
                <Card className="p-5">
                  <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-3">Business details</p>
                  <div className="flex flex-col gap-1 text-sm">
                    {order.customer_ico && <div className="flex justify-between"><span className="text-text-muted">ICO</span><span className="font-mono text-text-primary">{order.customer_ico}</span></div>}
                    {order.customer_dic && <div className="flex justify-between"><span className="text-text-muted">DIC</span><span className="font-mono text-text-primary">{order.customer_dic}</span></div>}
                  </div>
                </Card>
              )}

              {order.created_by && (
                <Card className="p-5">
                  <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-3">Created by</p>
                  <p className="text-sm text-text-primary font-medium">{order.created_by.first_name} {order.created_by.last_name}</p>
                  <p className="text-xs text-text-muted font-mono">{order.created_by.email}</p>
                </Card>
              )}
            </div>
          </div>

          <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Order">
            <OrderForm
              products={products}
              initial={{
                customer_name: order.customer_name,
                customer_ico: order.customer_ico || '',
                customer_dic: order.customer_dic || '',
                contact_email: order.contact_email,
                contact_phone: order.contact_phone || '',
                address_line_1: order.address_line_1,
                address_line_2: order.address_line_2 || '',
                address_city: order.address_city,
                address_country: order.address_country,
                address_zip: order.address_zip,
                products: order.items?.map(i => ({ product_id: i.product_id, quantity: parseInt(i.quantity) })) || [],
              }}
              onSubmit={handleEdit}
              loading={saving}
            />
          </Modal>

          <ConfirmDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete order" message={`Delete order for "${order.customer_name}"?`} loading={deleting} />
        </>
      )}
    </div>
  );
}
