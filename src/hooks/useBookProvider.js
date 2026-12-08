import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Sends the visitor to the booking form (or to login first). `target` can be a provider card or a service.
export function useBookProvider() {
  const nav = useNavigate(); const { user } = useAuth();
  return (target = {}) => {
    const q = new URLSearchParams();
    if (target.categoryId) q.set('category', target.categoryId);
    if (target.provider) { q.set('provider', target.provider.userId); q.set('category', q.get('category') || target.provider.categories?.[0]?._id || ''); }
    const to = `/customer/book?${q.toString()}`;
    if (!user) nav('/login', { state: { from: to } });
    else if (user.role !== 'CUSTOMER') nav('/' + user.role.toLowerCase() + '/dashboard');
    else nav(to);
  };
}
