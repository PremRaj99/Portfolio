'use client';

import { CredentialResponse, GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { useCallback, useEffect, useState } from 'react';
import {
  FiCheckCircle,
  FiClock,
  FiEye,
  FiInbox,
  FiLock,
  FiLogOut,
  FiMail,
  FiRefreshCw,
  FiSearch,
  FiShield,
  FiTrash2,
  FiTrendingUp,
  FiUser,
} from 'react-icons/fi';
import Card from '../../components/common/Card';

interface ContactInquiry {
  _id: string;
  name: string;
  email: string;
  projectType: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  createdAt: string;
}

interface Stats {
  total: number;
  unread: number;
  domains: Record<string, number>;
}

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<{
    name: string;
    email: string;
    picture?: string;
  } | null>(null);
  const [authError, setAuthError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [contacts, setContacts] = useState<ContactInquiry[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, unread: 0, domains: {} });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDomain, setFilterDomain] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedContact, setSelectedContact] = useState<ContactInquiry | null>(null);
  const [devEmail, setDevEmail] = useState('web.premraj@gmail.com');

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

  // Check saved session token on load
  useEffect(() => {
    const savedToken = localStorage.getItem('portfolio_admin_token');
    const savedUser = localStorage.getItem('portfolio_admin_user');

    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setAdminUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('portfolio_admin_token');
        localStorage.removeItem('portfolio_admin_user');
      }
    }
  }, []);

  const fetchContacts = useCallback(
    async (authToken: string) => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/contacts`, {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setContacts(data.contacts || []);
          setStats(data.stats || { total: 0, unread: 0, domains: {} });
        } else {
          setAuthError(data.message || 'Failed to fetch contacts');
          if (res.status === 401 || res.status === 403) {
            handleLogout();
          }
        }
      } catch (err) {
        console.error('Fetch contacts error:', err);
      } finally {
        setLoading(false);
      }
    },
    [API_BASE_URL],
  );

  useEffect(() => {
    if (token) {
      fetchContacts(token);
    }
  }, [token, fetchContacts]);

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    setAuthError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: credentialResponse.credential }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setToken(data.token);
        setAdminUser(data.user);
        localStorage.setItem('portfolio_admin_token', data.token);
        localStorage.setItem('portfolio_admin_user', JSON.stringify(data.user));
      } else {
        setAuthError(data.message || 'Access denied for this Google account.');
      }
    } catch {
      setAuthError('Authentication server connection failed.');
    }
  };

  const handleDevLogin = async () => {
    setAuthError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: devEmail }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setToken(data.token);
        setAdminUser(data.user);
        localStorage.setItem('portfolio_admin_token', data.token);
        localStorage.setItem('portfolio_admin_user', JSON.stringify(data.user));
      } else {
        setAuthError(data.message || 'Dev login failed.');
      }
    } catch {
      setAuthError('API connection failed. Make sure the API server is running on port 5000.');
    }
  };

  const handleLogout = () => {
    setToken(null);
    setAdminUser(null);
    setContacts([]);
    localStorage.removeItem('portfolio_admin_token');
    localStorage.removeItem('portfolio_admin_user');
  };

  const toggleReadStatus = async (contactId: string, currentStatus: string) => {
    if (!token) return;
    const newStatus = currentStatus === 'read' ? 'unread' : 'read';

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/contacts/${contactId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        fetchContacts(token);
        if (selectedContact && selectedContact._id === contactId) {
          setSelectedContact({ ...selectedContact, status: newStatus });
        }
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleDelete = async (contactId: string) => {
    if (!token || !confirm('Are you sure you want to delete this contact inquiry?')) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/contacts/${contactId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        if (selectedContact?._id === contactId) setSelectedContact(null);
        fetchContacts(token);
      }
    } catch (err) {
      console.error('Failed to delete contact:', err);
    }
  };

  const filteredContacts = contacts.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDomain = filterDomain === 'all' || c.projectType === filterDomain;
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    return matchesSearch && matchesDomain && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-black p-4 text-neutral-100 sm:p-8">
      {!token ? (
        // Unauthenticated Admin Sign-In Screen
        <div className="mx-auto flex max-w-md flex-col items-center justify-center pt-16 sm:pt-24">
          <Card className="w-full border border-orange-500/30 bg-neutral-950 p-8 shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-orange-500/30 bg-orange-500/10 text-orange-400">
                <FiLock size={28} />
              </div>

              <h1 className="mt-4 text-2xl font-extrabold text-white">Admin Access Showcase</h1>
              <p className="mt-2 text-xs text-neutral-400">
                Sign in with Google to access the confidential user inquiry database and email logs.
              </p>

              {authError && (
                <div className="mt-4 w-full rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-left text-xs text-red-400">
                  {authError}
                </div>
              )}

              <div className="mt-8 flex w-full flex-col items-center justify-center gap-4">
                {GOOGLE_CLIENT_ID ? (
                  <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={() => setAuthError('Google Sign-In failed.')}
                      theme="filled_black"
                      shape="pill"
                    />
                  </GoogleOAuthProvider>
                ) : (
                  <div className="flex w-full flex-col items-center gap-3">
                    <p className="font-mono text-[11px] text-neutral-500">
                      (No Google Client ID set in env — standard Dev Bypass enabled for testing)
                    </p>

                    <div className="flex w-full gap-2">
                      <input
                        type="email"
                        value={devEmail}
                        onChange={(e) => setDevEmail(e.target.value)}
                        placeholder="web.premraj@gmail.com"
                        className="w-full rounded-xl border border-white/10 bg-neutral-900 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
                      />
                      <button
                        type="button"
                        onClick={handleDevLogin}
                        className="shrink-0 cursor-pointer rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-black transition-all hover:bg-orange-400"
                      >
                        Authenticate Admin
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center gap-2 font-mono text-[11px] text-neutral-500">
                <FiShield size={12} className="text-emerald-400" />
                <span>Restricted to Authorized Admins (`web.premraj@gmail.com`)</span>
              </div>
            </div>
          </Card>
        </div>
      ) : (
        // Authenticated Admin Showcase Dashboard
        <div className="mx-auto max-w-6xl flex-col gap-8">
          {/* Top Bar Header */}
          <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                <span className="font-mono text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                  Live Serverless Backend Showcase
                </span>
              </div>
              <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                Inquiry Data Control Center
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-neutral-900 px-4 py-2">
                {adminUser?.picture ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={adminUser.picture} alt="Admin" className="h-7 w-7 rounded-full" />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-500/20 text-orange-400">
                    <FiUser size={14} />
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-white">
                    {adminUser?.name || 'Prem Raj Admin'}
                  </span>
                  <span className="font-mono text-[10px] text-neutral-400">{adminUser?.email}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-neutral-300 transition-all hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-400"
              >
                <FiLogOut size={14} />
                <span>Exit</span>
              </button>
            </div>
          </div>

          {/* Stats Overview Metric Cards */}
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Card className="border border-orange-500/30 bg-neutral-950 p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-neutral-400">Total Inquiries</span>
                <FiInbox size={18} className="text-orange-400" />
              </div>
              <div className="mt-3 text-3xl font-black text-white">{stats.total}</div>
              <span className="mt-1 block text-[11px] text-neutral-500">
                Stored in MongoDB Atlas
              </span>
            </Card>

            <Card className="border border-emerald-500/30 bg-neutral-950 p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-neutral-400">Unread Requests</span>
                <FiMail size={18} className="text-emerald-400" />
              </div>
              <div className="mt-3 text-3xl font-black text-emerald-400">{stats.unread}</div>
              <span className="mt-1 block text-[11px] text-neutral-500">Requires follow-up</span>
            </Card>

            <Card className="border border-blue-500/30 bg-neutral-950 p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-neutral-400">Automated Mail</span>
                <FiCheckCircle size={18} className="text-blue-400" />
              </div>
              <div className="mt-3 text-xl font-bold text-white">Gmail SMTP</div>
              <span className="mt-1 block text-[11px] text-neutral-500">Auto-thank you active</span>
            </Card>

            <Card className="border border-purple-500/30 bg-neutral-950 p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-neutral-400">Primary Domain</span>
                <FiTrendingUp size={18} className="text-purple-400" />
              </div>
              <div className="mt-3 text-xl font-bold text-white">
                {Object.keys(stats.domains || {}).length > 0
                  ? Object.entries(stats.domains).sort((a, b) => b[1] - a[1])[0][0]
                  : 'AI SaaS'}
              </div>
              <span className="mt-1 block text-[11px] text-neutral-500">Top project inquiry</span>
            </Card>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="mt-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <FiSearch size={14} className="absolute top-3 left-3.5 text-neutral-500" />
              <input
                type="text"
                placeholder="Search inquiries by name, email, or content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-neutral-900/80 py-2 pr-4 pl-9 text-xs text-white outline-none focus:border-orange-500/60"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={filterDomain}
                onChange={(e) => setFilterDomain(e.target.value)}
                className="rounded-xl border border-white/10 bg-neutral-900 px-3 py-2 text-xs text-neutral-300 outline-none focus:border-orange-500"
              >
                <option value="all">All Domains</option>
                <option value="AI SaaS">AI SaaS</option>
                <option value="Full Stack App">Full Stack App</option>
                <option value="E-Commerce & Payments">E-Commerce</option>
                <option value="Consulting / Role">Consulting / Role</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-xl border border-white/10 bg-neutral-900 px-3 py-2 text-xs text-neutral-300 outline-none focus:border-orange-500"
              >
                <option value="all">All Status</option>
                <option value="unread">Unread Only</option>
                <option value="read">Read Only</option>
              </select>

              <button
                type="button"
                onClick={() => token && fetchContacts(token)}
                className="flex items-center gap-1 rounded-xl border border-white/10 bg-neutral-900 p-2 text-neutral-400 hover:text-white"
                title="Refresh Data"
              >
                <FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          {/* User Request Data Table & Drawer */}
          <div className="mt-4 grid gap-6 lg:grid-cols-12">
            <div
              className={`${selectedContact ? 'lg:col-span-7' : 'lg:col-span-12'} transition-all`}
            >
              <Card className="overflow-hidden border border-white/10 bg-neutral-950 p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-neutral-300">
                    <thead className="border-b border-white/10 bg-neutral-900/60 font-mono text-[11px] text-neutral-400 uppercase">
                      <tr>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5">Contact</th>
                        <th className="p-3.5">Domain</th>
                        <th className="p-3.5">Date</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredContacts.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-neutral-500">
                            {loading
                              ? 'Fetching inquiries from database...'
                              : 'No contact inquiries found.'}
                          </td>
                        </tr>
                      ) : (
                        filteredContacts.map((contact) => (
                          <tr
                            key={contact._id}
                            className={`transition-colors hover:bg-white/[0.02] ${
                              selectedContact?._id === contact._id ? 'bg-orange-500/10' : ''
                            }`}
                          >
                            <td className="p-3.5">
                              <span
                                className={`inline-flex h-2 w-2 rounded-full ${
                                  contact.status === 'unread'
                                    ? 'animate-ping bg-orange-500'
                                    : 'bg-neutral-600'
                                }`}
                              />
                            </td>

                            <td className="p-3.5">
                              <div className="font-bold text-white">{contact.name}</div>
                              <div className="font-mono text-[11px] text-neutral-400">
                                {contact.email}
                              </div>
                            </td>

                            <td className="p-3.5">
                              <span className="inline-block rounded-md border border-white/10 bg-neutral-900 px-2 py-0.5 font-mono text-[10px] font-semibold text-neutral-300">
                                {contact.projectType}
                              </span>
                            </td>

                            <td className="p-3.5 font-mono text-[11px] text-neutral-400">
                              {new Date(contact.createdAt).toLocaleDateString()}
                            </td>

                            <td className="p-3.5 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedContact(contact)}
                                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
                                  title="View Details"
                                >
                                  <FiEye size={14} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => toggleReadStatus(contact._id, contact.status)}
                                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-emerald-400"
                                  title={contact.status === 'read' ? 'Mark Unread' : 'Mark Read'}
                                >
                                  <FiCheckCircle
                                    size={14}
                                    className={contact.status === 'read' ? 'text-emerald-400' : ''}
                                  />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDelete(contact._id)}
                                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-red-500/20 hover:text-red-400"
                                  title="Delete Record"
                                >
                                  <FiTrash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>

            {/* Selected Detail Drawer Panel */}
            {selectedContact && (
              <div className="lg:col-span-5">
                <Card className="sticky top-8 border border-orange-500/30 bg-neutral-950 p-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h3 className="text-base font-bold text-white">Inquiry Detail</h3>
                    <button
                      type="button"
                      onClick={() => setSelectedContact(null)}
                      className="text-xs text-neutral-400 hover:text-white"
                    >
                      Close
                    </button>
                  </div>

                  <div className="mt-4 flex flex-col gap-4">
                    <div>
                      <span className="font-mono text-[10px] text-neutral-500 uppercase">
                        Sender Name
                      </span>
                      <div className="text-sm font-bold text-white">{selectedContact.name}</div>
                    </div>

                    <div>
                      <span className="font-mono text-[10px] text-neutral-500 uppercase">
                        Email Address
                      </span>
                      <div className="font-mono text-xs text-orange-400">
                        {selectedContact.email}
                      </div>
                    </div>

                    <div>
                      <span className="font-mono text-[10px] text-neutral-500 uppercase">
                        Project Domain
                      </span>
                      <div className="mt-1">
                        <span className="inline-block rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-emerald-400">
                          {selectedContact.projectType}
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="font-mono text-[10px] text-neutral-500 uppercase">
                        Submitted Timestamp
                      </span>
                      <div className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-neutral-300">
                        <FiClock size={12} className="text-neutral-500" />
                        <span>{new Date(selectedContact.createdAt).toLocaleString()}</span>
                      </div>
                    </div>

                    <div>
                      <span className="font-mono text-[10px] text-neutral-500 uppercase">
                        Message Payload
                      </span>
                      <div className="mt-1.5 rounded-xl border border-white/10 bg-neutral-900/90 p-3.5 text-xs leading-relaxed whitespace-pre-wrap text-neutral-200">
                        {selectedContact.message}
                      </div>
                    </div>

                    <div className="mt-2 flex gap-2">
                      <a
                        href={`mailto:${selectedContact.email}?subject=Re:%20${encodeURIComponent(
                          selectedContact.projectType,
                        )}%20Inquiry%20-%20Prem%20Raj`}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-black transition-all hover:bg-orange-400"
                      >
                        <FiMail size={14} />
                        <span>Direct Reply Email</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDelete(selectedContact._id)}
                        className="flex items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs font-bold text-red-400 hover:bg-red-500/20"
                        title="Delete"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
