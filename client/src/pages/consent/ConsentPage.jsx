import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { resolveQRCode } from '../../services/qr.service';
import { submitConsent } from '../../services/consent.service';
import { Phone, Check, Loader2, MessageSquare, ShieldCheck } from 'lucide-react';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';

export default function ConsentPage() {
  const { shortCode } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [menuConsent, setMenuConsent] = useState(true);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await resolveQRCode(shortCode);
        setRestaurant(data.restaurant || data);
      } catch (err) {
        setError('This QR code is invalid or has expired.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [shortCode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phone.trim()) {
      toast.error('Please enter your phone number');
      return;
    }
    if (!menuConsent) {
      toast.error('You must consent to receive the menu');
      return;
    }
    const fullPhone = `${countryCode}${phone.replace(/\D/g, '')}`;
    try {
      setSubmitting(true);
      await submitConsent(fullPhone, shortCode, menuConsent, marketingConsent);
      setSubmitted(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-red-50 flex items-center justify-center mb-4">
            <MessageSquare className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Oops!</h2>
          <p className="text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-6">
            <Check className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Check your WhatsApp!</h2>
          <p className="text-gray-500 mb-4">
            Your menu is on its way. You should receive it in a few seconds.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 text-green-700 text-sm font-medium">
            <MessageSquare className="w-4 h-4" />
            Sent via WhatsApp
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg max-w-sm w-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-center">
          {restaurant?.logoUrl ? (
            <img
              src={restaurant.logoUrl}
              alt={restaurant.name}
              className="w-16 h-16 rounded-full mx-auto mb-3 border-2 border-white/30 object-cover"
            />
          ) : (
            <div className="w-16 h-16 rounded-full mx-auto mb-3 bg-white/20 flex items-center justify-center">
              <MessageSquare className="w-8 h-8 text-white" />
            </div>
          )}
          <h1 className="text-xl font-bold text-white">{restaurant?.name || 'Restaurant'}</h1>
          <p className="text-green-100 text-sm mt-1">Get our menu on WhatsApp</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Phone input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              WhatsApp Number
            </label>
            <div className="flex gap-2">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-24 rounded-lg border border-gray-300 py-2.5 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="+91">+91</option>
                <option value="+1">+1</option>
                <option value="+44">+44</option>
                <option value="+971">+971</option>
                <option value="+966">+966</option>
                <option value="+61">+61</option>
                <option value="+65">+65</option>
                <option value="+60">+60</option>
                <option value="+62">+62</option>
                <option value="+86">+86</option>
              </select>
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="tel"
                  placeholder="Enter phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Consent checkboxes */}
          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={menuConsent}
                onChange={(e) => setMenuConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                required
              />
              <span className="text-sm text-gray-700">
                I consent to receive the restaurant menu via WhatsApp{' '}
                <span className="text-red-500">*</span>
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={marketingConsent}
                onChange={(e) => setMarketingConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
              />
              <span className="text-sm text-gray-700">
                I'd also like to receive special offers and promotions
              </span>
            </label>
          </div>

          {/* Privacy notice */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-gray-50">
            <ShieldCheck className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-gray-500">
              Your phone number will only be used to send you the menu and, if you opted in,
              promotional offers. You can unsubscribe at any time. We respect your privacy.
            </p>
          </div>

          <Button
            type="submit"
            loading={submitting}
            className="w-full !bg-green-600 hover:!bg-green-700 focus:!ring-green-500"
            size="lg"
          >
            <MessageSquare className="w-4 h-4 mr-2" />
            Send Me the Menu
          </Button>
        </form>
      </div>
    </div>
  );
}
