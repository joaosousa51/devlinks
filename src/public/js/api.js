// DevLinks API Helper
const API = {
  async request(method, path, body = null) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin'
    };
    if (body) opts.body = JSON.stringify(body);

    const res = await fetch(`/api${path}`, opts);
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Erro desconhecido');
    }
    return data;
  },

  // Auth
  login: (login, password) => API.request('POST', '/auth/login', { login, password }),
  register: (data) => API.request('POST', '/auth/register', data),
  logout: () => API.request('POST', '/auth/logout'),
  me: () => API.request('GET', '/auth/me'),

  // Links
  getLinks: () => API.request('GET', '/links'),
  createLink: (data) => API.request('POST', '/links', data),
  updateLink: (id, data) => API.request('PUT', `/links/${id}`, data),
  deleteLink: (id) => API.request('DELETE', `/links/${id}`),
  reorderLinks: (order) => API.request('PUT', '/links/reorder/batch', { order }),
  clickLink: (id) => API.request('POST', `/links/${id}/click`),
  getStats: () => API.request('GET', '/links/stats/overview'),

  // Profile
  updateProfile: (data) => API.request('PUT', '/profile', data),
  getProfile: (username) => API.request('GET', `/profile/${username}`),
  getThemes: () => API.request('GET', '/profile/themes/list'),
};

// Toast notification
function showToast(message, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 24px;
    right: 24px;
    padding: 12px 24px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    color: white;
    background: ${type === 'error' ? '#ef4444' : type === 'success' ? '#22c55e' : '#6c5ce7'};
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 10000;
    animation: toastIn 0.3s ease;
  `;

  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Add toast animations
const style = document.createElement('style');
style.textContent = `
  @keyframes toastIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes toastOut { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(10px); } }
`;
document.head.appendChild(style);
