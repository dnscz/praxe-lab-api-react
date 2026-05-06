import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingCart, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import { productsApi } from '../api/products';
import { ordersApi } from '../api/orders';
import type { Product, Order } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { Card, StatusBadge, Skeleton } from '../components/ui';

function StatCard({ label, value, icon, loading }: { label: string; value: string | number; icon: React.ReactNode; loading: boolean }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-mono text-text-muted uppercase tracking-widest mb-2">{label}</p>
          {loading ? <Skeleton className="h-8 w-16" /> : <p className="font-display text-3xl font-bold text-text-primary">{value}</p>}
        </div>
        <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center text-accent flex-shrink-0">
          {icon}
        </div>
      </div>
    </Card>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([productsApi.index(), ordersApi.index()])
      .then(([p, o]) => {
        setProducts(p.data.data);
        setOrders(o.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total_price || '0'), 0);
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const recentOrders = orders.slice(0, 5);

  return (
    <div className="p-8 animate-fadeIn">
      {/* Header */}
      <div className="mb-8">
        <p className="text-text-muted text-sm font-mono mb-1">Welcome back</p>
        <h1 className="font-display text-3xl font-bold text-text-primary">
          {user?.first_name} {user?.last_name}
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Products" value={products.length} icon={<Package size={18} />} loading={loading} />
        <StatCard label="Total Orders" value={orders.length} icon={<ShoppingCart size={18} />} loading={loading} />
        <StatCard label="Revenue" value={`$${totalRevenue.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} icon={<TrendingUp size={18} />} loading={loading} />
        <StatCard label="Pending" value={pendingOrders} icon={<Clock size={18} />} loading={loading} />
      </div>

      {/* Recent orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="font-display font-semibold text-text-primary">Recent Orders</h2>
            <Link to="/orders" className="text-xs text-text-muted hover:text-accent transition-colors flex items-center gap-1 font-mono">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-5 py-3.5 flex items-center gap-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-5 w-20 ml-auto" />
                </div>
              ))
            ) : recentOrders.length === 0 ? (
              <p className="text-text-muted text-sm text-center py-8">No orders yet</p>
            ) : (
              recentOrders.map(order => (
                <Link key={order.id} to={`/orders/${order.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-surface-2 transition-colors group">
                  <div>
                    <p className="text-sm font-medium text-text-primary group-hover:text-accent transition-colors">{order.customer_name}</p>
                    <p className="text-xs text-text-muted font-mono mt-0.5">{order.contact_email}</p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={order.status} />
                    <p className="text-xs text-text-muted font-mono mt-1">${parseFloat(order.total_price).toFixed(2)}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="font-display font-semibold text-text-primary">Recent Products</h2>
            <Link to="/products" className="text-xs text-text-muted hover:text-accent transition-colors flex items-center gap-1 font-mono">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-5 py-3.5 flex items-center gap-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-16 ml-auto" />
                </div>
              ))
            ) : products.slice(0, 5).length === 0 ? (
              <p className="text-text-muted text-sm text-center py-8">No products yet</p>
            ) : (
              products.slice(0, 5).map(product => (
                <Link key={product.id} to={`/products/${product.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-surface-2 transition-colors group">
                  <div>
                    <p className="text-sm font-medium text-text-primary group-hover:text-accent transition-colors">{product.name}</p>
                    {product.description && <p className="text-xs text-text-muted mt-0.5 line-clamp-1">{product.description}</p>}
                  </div>
                  <span className="text-sm font-mono font-semibold text-accent">${parseFloat(product.unit_price).toFixed(2)}</span>
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
