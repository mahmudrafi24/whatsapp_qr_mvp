import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { updateRestaurant, configureWhatsApp } from '../../services/restaurant.service';
import { Settings, MessageSquare, Save } from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { selectedRestaurant, refetch } = useOutletContext();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingWhatsApp, setSavingWhatsApp] = useState(false);

  const [profile, setProfile] = useState({
    name: '',
    address: '',
    phone: '',
    reviewLink: '',
    reviewDelay: 30,
  });

  const [whatsapp, setWhatsapp] = useState({
    phoneNumberId: '',
    accessToken: '',
    businessAccountId: '',
  });

  useEffect(() => {
    if (selectedRestaurant) {
      setProfile({
        name: selectedRestaurant.name || '',
        address: selectedRestaurant.address || '',
        phone: selectedRestaurant.phone || '',
        reviewLink: selectedRestaurant.reviewLink || selectedRestaurant.googleReviewLink || '',
        reviewDelay: selectedRestaurant.reviewDelay ?? selectedRestaurant.reviewDelayMinutes ?? 30,
      });
      const wa = selectedRestaurant.whatsapp || selectedRestaurant.whatsappConfig || {};
      setWhatsapp({
        phoneNumberId: wa.phoneNumberId || '',
        accessToken: wa.accessToken || '',
        businessAccountId: wa.businessAccountId || '',
      });
    }
  }, [selectedRestaurant]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profile.name.trim()) {
      toast.error('Restaurant name is required');
      return;
    }
    try {
      setSavingProfile(true);
      await updateRestaurant(selectedRestaurant._id, {
        name: profile.name.trim(),
        address: profile.address.trim(),
        phone: profile.phone.trim(),
        reviewLink: profile.reviewLink.trim(),
        reviewDelay: Number(profile.reviewDelay) || 30,
      });
      toast.success('Restaurant profile updated!');
      if (refetch) await refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveWhatsApp = async (e) => {
    e.preventDefault();
    try {
      setSavingWhatsApp(true);
      await configureWhatsApp(selectedRestaurant._id, {
        phoneNumberId: whatsapp.phoneNumberId.trim(),
        accessToken: whatsapp.accessToken.trim(),
        businessAccountId: whatsapp.businessAccountId.trim(),
      });
      toast.success('WhatsApp configuration saved!');
      if (refetch) await refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save WhatsApp config');
    } finally {
      setSavingWhatsApp(false);
    }
  };

  if (!selectedRestaurant) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <p className="text-gray-500 mt-1">Manage your restaurant profile and integrations</p>
      </div>

      {/* Restaurant Profile */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
            <Settings className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Restaurant Profile</h3>
            <p className="text-sm text-gray-500">Basic information about your restaurant</p>
          </div>
        </div>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Restaurant Name"
              placeholder="Your Restaurant Name"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              required
            />
            <Input
              label="Phone"
              type="tel"
              placeholder="+91 98765 43210"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            />
          </div>
          <Input
            label="Address"
            placeholder="123 Main St, City, State"
            value={profile.address}
            onChange={(e) => setProfile({ ...profile, address: e.target.value })}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Google Review Link"
              placeholder="https://g.page/your-restaurant/review"
              value={profile.reviewLink}
              onChange={(e) => setProfile({ ...profile, reviewLink: e.target.value })}
            />
            <Input
              label="Review Delay (minutes)"
              type="number"
              placeholder="30"
              value={profile.reviewDelay}
              onChange={(e) => setProfile({ ...profile, reviewDelay: e.target.value })}
            />
          </div>
          <p className="text-xs text-gray-500">
            The review link is sent to customers after their visit. The delay determines how long to wait
            before sending the review request.
          </p>
          <div className="flex justify-end pt-2">
            <Button type="submit" loading={savingProfile}>
              <Save className="w-4 h-4 mr-2" />
              Save Profile
            </Button>
          </div>
        </form>
      </Card>

      {/* WhatsApp Configuration */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">WhatsApp Configuration</h3>
            <p className="text-sm text-gray-500">Connect your WhatsApp Business API</p>
          </div>
        </div>
        <form onSubmit={handleSaveWhatsApp} className="space-y-4">
          <Input
            label="Phone Number ID"
            placeholder="Enter your WhatsApp Phone Number ID"
            value={whatsapp.phoneNumberId}
            onChange={(e) => setWhatsapp({ ...whatsapp, phoneNumberId: e.target.value })}
          />
          <Input
            label="Access Token"
            type="password"
            placeholder="Enter your WhatsApp Access Token"
            value={whatsapp.accessToken}
            onChange={(e) => setWhatsapp({ ...whatsapp, accessToken: e.target.value })}
          />
          <Input
            label="Business Account ID"
            placeholder="Enter your WhatsApp Business Account ID"
            value={whatsapp.businessAccountId}
            onChange={(e) => setWhatsapp({ ...whatsapp, businessAccountId: e.target.value })}
          />
          <div className="p-3 rounded-lg bg-yellow-50 border border-yellow-100">
            <p className="text-xs text-yellow-800">
              These credentials are from the Meta Business Platform. You need a WhatsApp Business API account
              to send messages. Your access token is stored securely and never shared.
            </p>
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" loading={savingWhatsApp}>
              <Save className="w-4 h-4 mr-2" />
              Save WhatsApp Config
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
