import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { createQRCode, getQRCodes, deleteQRCode } from '../../services/qr.service';
import { QrCode, Plus, Trash2, Download, Copy, Check, ExternalLink } from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import toast from 'react-hot-toast';

export default function QRCodesPage() {
  const { selectedRestaurant } = useOutletContext();
  const [qrCodes, setQrCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [label, setLabel] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchQRCodes = async () => {
    if (!selectedRestaurant?._id) return;
    try {
      setLoading(true);
      const data = await getQRCodes(selectedRestaurant._id);
      setQrCodes(data.qrCodes || data || []);
    } catch (error) {
      console.error('Failed to fetch QR codes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQRCodes();
  }, [selectedRestaurant?._id]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!label.trim()) {
      toast.error('Please enter a label');
      return;
    }
    try {
      setCreating(true);
      await createQRCode(selectedRestaurant._id, { label: label.trim() });
      toast.success('QR code created!');
      setShowCreateModal(false);
      setLabel('');
      await fetchQRCodes();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create QR code');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (qrId) => {
    try {
      await deleteQRCode(qrId);
      toast.success('QR code deleted');
      setDeleteConfirm(null);
      await fetchQRCodes();
    } catch (error) {
      toast.error('Failed to delete QR code');
    }
  };

  const handleCopyLink = (shortCode) => {
    const url = `${window.location.origin}/c/${shortCode}`;
    navigator.clipboard.writeText(url);
    setCopiedId(shortCode);
    toast.success('Link copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadQR = (qrCode) => {
    if (!qrCode.qrDataUrl) {
      toast.error('QR code image not available');
      return;
    }
    const link = document.createElement('a');
    link.download = `qr-${qrCode.label || qrCode.shortCode}.png`;
    link.href = qrCode.qrDataUrl;
    link.click();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">QR Codes</h2>
          <p className="text-gray-500 mt-1">Generate and manage your QR codes</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Generate QR Code
        </Button>
      </div>

      {qrCodes.length === 0 ? (
        <Card>
          <EmptyState
            icon={QrCode}
            title="No QR codes yet"
            description="Generate a QR code for your restaurant. Customers scan it to receive your menu on WhatsApp."
            actionLabel="Generate QR Code"
            onAction={() => setShowCreateModal(true)}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {qrCodes.map((qr) => (
            <Card key={qr._id} padding="p-0">
              <div className="p-5">
                {/* QR Image */}
                <div className="flex justify-center mb-4">
                  {qr.qrDataUrl ? (
                    <img
                      src={qr.qrDataUrl}
                      alt={`QR Code: ${qr.label}`}
                      className="w-40 h-40 rounded-lg border border-gray-100"
                    />
                  ) : (
                    <div className="w-40 h-40 rounded-lg bg-gray-50 flex items-center justify-center">
                      <QrCode className="w-16 h-16 text-gray-300" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="text-center mb-4">
                  <h3 className="font-semibold text-gray-900">{qr.label}</h3>
                  <p className="text-xs text-gray-400 font-mono mt-1">{qr.shortCode}</p>
                  <div className="flex items-center justify-center gap-3 mt-2">
                    <span className="text-sm text-gray-500">
                      {qr.scanCount ?? 0} scans
                    </span>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                      qr.isActive !== false
                        ? 'bg-green-50 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      {qr.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDownloadQR(qr)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                  <button
                    onClick={() => handleCopyLink(qr.shortCode)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                  >
                    {copiedId === qr.shortCode ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy Link
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(qr._id)}
                    className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Generate QR Code"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Label"
            placeholder="e.g., Table 1, Main Entrance, Takeaway Counter"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            required
          />
          <p className="text-sm text-gray-500">
            Give this QR code a label to help you identify where it's placed.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Generate
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete QR Code"
      >
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete this QR code? The printed QR codes will stop working.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => handleDelete(deleteConfirm)}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
