import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getContacts, exportContacts, unsubscribeContact } from '../../services/contact.service';
import {
  Users,
  Download,
  ChevronLeft,
  ChevronRight,
  UserX,
  Phone,
} from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

export default function ContactsPage() {
  const { selectedRestaurant } = useOutletContext();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalContacts, setTotalContacts] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [unsubConfirm, setUnsubConfirm] = useState(null);

  const limit = 20;

  const fetchContacts = async () => {
    if (!selectedRestaurant?._id) return;
    try {
      setLoading(true);
      const data = await getContacts(selectedRestaurant._id, page, limit);
      setContacts(data.contacts || data.data || []);
      setTotalPages(data.totalPages || data.pages || 1);
      setTotalContacts(data.total || data.totalContacts || 0);
    } catch (error) {
      console.error('Failed to fetch contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [selectedRestaurant?._id, page]);

  const handleExport = async () => {
    try {
      setExporting(true);
      const blob = await exportContacts(selectedRestaurant._id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `contacts-${selectedRestaurant.name}-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Contacts exported!');
    } catch (error) {
      toast.error('Failed to export contacts');
    } finally {
      setExporting(false);
    }
  };

  const handleUnsubscribe = async (contactId) => {
    try {
      await unsubscribeContact(contactId);
      toast.success('Contact unsubscribed');
      setUnsubConfirm(null);
      await fetchContacts();
    } catch (error) {
      toast.error('Failed to unsubscribe contact');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Contacts</h2>
          <p className="text-gray-500 mt-1">
            {totalContacts} total contact{totalContacts !== 1 ? 's' : ''}
          </p>
        </div>
        {contacts.length > 0 && (
          <Button variant="secondary" onClick={handleExport} loading={exporting}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        )}
      </div>

      {contacts.length === 0 ? (
        <Card>
          <EmptyState
            icon={Users}
            title="No contacts yet"
            description="Contacts will appear here when customers scan your QR code and consent to receive your menu."
          />
        </Card>
      ) : (
        <Card padding="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Phone</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 hidden sm:table-cell">First Visit</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 hidden md:table-cell">Last Visit</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Visits</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {contacts.map((contact) => (
                  <tr key={contact._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="font-mono text-gray-900">{contact.phone}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-500 hidden sm:table-cell">
                      {contact.firstVisit
                        ? new Date(contact.firstVisit).toLocaleDateString()
                        : contact.createdAt
                        ? new Date(contact.createdAt).toLocaleDateString()
                        : '---'}
                    </td>
                    <td className="py-3 px-4 text-gray-500 hidden md:table-cell">
                      {contact.lastVisit
                        ? new Date(contact.lastVisit).toLocaleDateString()
                        : '---'}
                    </td>
                    <td className="py-3 px-4 text-gray-900 font-medium">
                      {contact.visitCount ?? contact.visits ?? 1}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                          contact.status === 'unsubscribed' || contact.optedOut
                            ? 'bg-red-50 text-red-700'
                            : 'bg-green-50 text-green-700'
                        }`}
                      >
                        {contact.status === 'unsubscribed' || contact.optedOut
                          ? 'Unsubscribed'
                          : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {contact.status !== 'unsubscribed' && !contact.optedOut && (
                        <button
                          onClick={() => setUnsubConfirm(contact._id)}
                          className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 transition-colors"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Unsubscribe</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Unsubscribe Confirmation */}
      <Modal
        isOpen={!!unsubConfirm}
        onClose={() => setUnsubConfirm(null)}
        title="Unsubscribe Contact"
      >
        <p className="text-gray-600 mb-6">
          Are you sure you want to unsubscribe this contact? They will no longer receive marketing messages.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setUnsubConfirm(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => handleUnsubscribe(unsubConfirm)}>
            Unsubscribe
          </Button>
        </div>
      </Modal>
    </div>
  );
}
