import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getAnalytics } from '../../services/analytics.service';
import {
  QrCode,
  Users,
  Star,
  MousePointerClick,
  TrendingUp,
  BarChart3,
} from 'lucide-react';
import StatsCard from '../../components/common/StatsCard';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AnalyticsPage() {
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
  const scanTrends = analytics?.scanTrends || analytics?.dailyScans || [];

  const totalScans = stats.totalScans ?? 0;
  const totalContacts = stats.totalContacts ?? 0;
  const reviewsSent = stats.reviewsSent ?? 0;
  const reviewsClicked = stats.reviewsClicked ?? 0;

  const conversionRate = totalScans > 0 ? ((totalContacts / totalScans) * 100).toFixed(1) : 0;
  const reviewClickRate = reviewsSent > 0 ? ((reviewsClicked / reviewsSent) * 100).toFixed(1) : 0;

  const maxScanCount = scanTrends.length > 0
    ? Math.max(...scanTrends.map((d) => d.count || d.scans || 0), 1)
    : 1;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Analytics</h2>
        <p className="text-gray-500 mt-1">Detailed performance metrics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          label="Total Scans"
          value={totalScans}
          icon={QrCode}
          change={stats.scansToday ? `${stats.scansToday} today` : null}
          changeType="positive"
        />
        <StatsCard
          label="Total Contacts"
          value={totalContacts}
          icon={Users}
          change={stats.contactsThisWeek ? `${stats.contactsThisWeek} this week` : null}
          changeType="positive"
        />
        <StatsCard
          label="Reviews Sent"
          value={reviewsSent}
          icon={Star}
        />
        <StatsCard
          label="Reviews Clicked"
          value={reviewsClicked}
          icon={MousePointerClick}
        />
      </div>

      {/* Conversion Rates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card title="Conversion Rate">
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-4xl font-bold text-indigo-600">{conversionRate}%</p>
              <p className="text-sm text-gray-500 mt-1">Contacts / Total Scans</p>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-500">Progress</span>
                <span className="text-gray-900 font-medium">{totalContacts} / {totalScans}</span>
              </div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(Number(conversionRate), 100)}%` }}
                />
              </div>
            </div>
          </div>
        </Card>

        <Card title="Review Click Rate">
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-4xl font-bold text-emerald-600">{reviewClickRate}%</p>
              <p className="text-sm text-gray-500 mt-1">Clicks / Reviews Sent</p>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-500">Progress</span>
                <span className="text-gray-900 font-medium">{reviewsClicked} / {reviewsSent}</span>
              </div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(Number(reviewClickRate), 100)}%` }}
                />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Scan Trends */}
      <Card title="Scan Trends">
        {scanTrends.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <BarChart3 className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p>No scan data available yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {scanTrends.slice(-14).map((day, index) => {
              const count = day.count || day.scans || 0;
              const percentage = (count / maxScanCount) * 100;
              const dateLabel = day.date || day._id || `Day ${index + 1}`;
              return (
                <div key={index} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-20 flex-shrink-0 text-right">
                    {typeof dateLabel === 'string' && dateLabel.includes('-')
                      ? new Date(dateLabel).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                      : dateLabel}
                  </span>
                  <div className="flex-1 h-6 bg-gray-50 rounded overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded transition-all duration-500 flex items-center"
                      style={{ width: `${Math.max(percentage, 2)}%` }}
                    >
                      <span className="text-[10px] text-white font-medium pl-2 whitespace-nowrap">
                        {count}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard
          label="Scans Today"
          value={stats.scansToday ?? 0}
          icon={TrendingUp}
        />
        <StatsCard
          label="Scans This Week"
          value={stats.scansThisWeek ?? 0}
          icon={BarChart3}
        />
        <StatsCard
          label="Marketing Opt-ins"
          value={stats.marketingOptIns ?? stats.marketingContacts ?? 0}
          icon={Users}
          change={
            totalContacts > 0
              ? `${Math.round(((stats.marketingOptIns || stats.marketingContacts || 0) / totalContacts) * 100)}% of contacts`
              : null
          }
          changeType="neutral"
        />
      </div>
    </div>
  );
}
