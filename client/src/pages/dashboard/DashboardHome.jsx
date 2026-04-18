import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getAnalytics } from '../../services/analytics.service';
import { QrCode, Users, Star, MousePointerClick, Eye, Clock } from 'lucide-react';
import StatsCard from '../../components/common/StatsCard';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function DashboardHome() {
  const { selectedRestaurant } = useOutletContext();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!selectedRestaurant?._id) return;
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const data = await getAnalytics(selectedRestaurant._id);
        setAnalytics(data);
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [selectedRestaurant?._id]);

  if (loading) return <LoadingSpinner />;

  const stats = analytics?.stats || analytics || {};
  const recentScans = analytics?.recentScans || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 mt-1">Overview of your restaurant performance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          label="Total Scans"
          value={stats.totalScans ?? 0}
          icon={QrCode}
          change={stats.scansToday ? `${stats.scansToday} today` : null}
          changeType="positive"
        />
        <StatsCard
          label="Total Contacts"
          value={stats.totalContacts ?? 0}
          icon={Users}
          change={stats.contactsThisWeek ? `${stats.contactsThisWeek} this week` : null}
          changeType="positive"
        />
        <StatsCard
          label="Reviews Sent"
          value={stats.reviewsSent ?? 0}
          icon={Star}
          change={stats.reviewsSentToday ? `${stats.reviewsSentToday} today` : null}
          changeType="neutral"
        />
        <StatsCard
          label="Reviews Clicked"
          value={stats.reviewsClicked ?? 0}
          icon={MousePointerClick}
          change={
            stats.reviewsSent
              ? `${Math.round(((stats.reviewsClicked || 0) / stats.reviewsSent) * 100)}% click rate`
              : null
          }
          changeType="positive"
        />
      </div>

      {/* Recent Activity */}
      <Card title="Recent Scans">
        {recentScans.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Eye className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p>No scans yet. Share your QR code to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Phone</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Time</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Consent</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentScans.slice(0, 10).map((scan, index) => (
                  <tr key={scan._id || index} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono text-gray-900">{scan.phone || '---'}</td>
                    <td className="py-3 px-4 text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {scan.createdAt
                          ? new Date(scan.createdAt).toLocaleString()
                          : '---'}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1">
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700">
                          Menu
                        </span>
                        {scan.marketingConsent && (
                          <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                            Marketing
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-500">{scan.qrLabel || scan.shortCode || '---'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
