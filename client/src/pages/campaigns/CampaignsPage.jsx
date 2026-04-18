import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { createCampaign, sendCampaign, getCampaigns } from '../../services/campaign.service';
import { Send, Plus, MessageSquare } from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import toast from 'react-hot-toast';

const statusColors = {
  draft: 'bg-gray-100 text-gray-700',
  sending: 'bg-yellow-50 text-yellow-700',
  completed: 'bg-green-50 text-green-700',
  failed: 'bg-red-50 text-red-700',
  sent: 'bg-green-50 text-green-700',
};

export default function CampaignsPage() {
  const { selectedRestaurant } = useOutletContext();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [sending, setSending] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    templateName: '',
    templateParams: '',
    sendImmediately: false,
  });

  const fetchCampaigns = async () => {
    if (!selectedRestaurant?._id) return;
    try {
      setLoading(true);
      const data = await getCampaigns(selectedRestaurant._id);
      setCampaigns(data.campaigns || data || []);
    } catch (error) {
      console.error('Failed to fetch campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, [selectedRestaurant?._id]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.templateName.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }
    try {
      setCreating(true);
      const payload = {
        name: formData.name.trim(),
        templateName: formData.templateName.trim(),
        templateParams: formData.templateParams
          ? formData.templateParams.split(',').map((p) => p.trim())
          : [],
        sendImmediately: formData.sendImmediately,
      };
      await createCampaign(selectedRestaurant._id, payload);
      toast.success(
        formData.sendImmediately
          ? 'Campaign created and sending!'
          : 'Campaign created as draft'
      );
      setShowCreateModal(false);
      setFormData({ name: '', templateName: '', templateParams: '', sendImmediately: false });
      await fetchCampaigns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create campaign');
    } finally {
      setCreating(false);
    }
  };

  const handleSend = async (campaignId) => {
    try {
      setSending(campaignId);
      await sendCampaign(campaignId);
      toast.success('Campaign is now sending!');
      await fetchCampaigns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send campaign');
    } finally {
      setSending(null);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Campaigns</h2>
          <p className="text-gray-500 mt-1">Create and send WhatsApp marketing campaigns</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Campaign
        </Button>
      </div>

      {campaigns.length === 0 ? (
        <Card>
          <EmptyState
            icon={Send}
            title="No campaigns yet"
            description="Create a WhatsApp campaign to send promotions and updates to your opted-in contacts."
            actionLabel="New Campaign"
            onAction={() => setShowCreateModal(true)}
          />
        </Card>
      ) : (
        <div className="grid gap-4">
          {campaigns.map((campaign) => (
            <Card key={campaign._id} padding="p-0">
              <div className="p-4 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900">{campaign.name}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Template: {campaign.templateName}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-2">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                            statusColors[campaign.status] || statusColors.draft
                          }`}
                        >
                          {campaign.status || 'draft'}
                        </span>
                        {campaign.stats && (
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <span>Sent: {campaign.stats.sent ?? 0}</span>
                            <span>Delivered: {campaign.stats.delivered ?? 0}</span>
                            <span>Read: {campaign.stats.read ?? 0}</span>
                          </div>
                        )}
                        {(campaign.sentCount !== undefined || campaign.deliveredCount !== undefined) && (
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <span>Sent: {campaign.sentCount ?? 0}</span>
                            <span>Delivered: {campaign.deliveredCount ?? 0}</span>
                            <span>Read: {campaign.readCount ?? 0}</span>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        Created {new Date(campaign.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  {(campaign.status === 'draft' || !campaign.status) && (
                    <Button
                      size="sm"
                      onClick={() => handleSend(campaign._id)}
                      loading={sending === campaign._id}
                    >
                      <Send className="w-3.5 h-3.5 mr-1.5" />
                      Send
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Campaign Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="New Campaign"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Campaign Name"
            placeholder="e.g., Weekend Special, New Menu Launch"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Input
            label="WhatsApp Template Name"
            placeholder="e.g., promotional_offer_v1"
            value={formData.templateName}
            onChange={(e) => setFormData({ ...formData, templateName: e.target.value })}
            required
          />
          <Input
            label="Template Parameters (comma-separated)"
            placeholder="e.g., 20% OFF, This Weekend Only"
            value={formData.templateParams}
            onChange={(e) => setFormData({ ...formData, templateParams: e.target.value })}
          />
          <p className="text-xs text-gray-500">
            Enter the dynamic values for your WhatsApp template, separated by commas.
          </p>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.sendImmediately}
              onChange={(e) => setFormData({ ...formData, sendImmediately: e.target.checked })}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            />
            <span className="text-sm text-gray-700">Send immediately after creating</span>
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              {formData.sendImmediately ? 'Create & Send' : 'Create Draft'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
