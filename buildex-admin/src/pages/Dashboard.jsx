import { useEffect, useState, useCallback } from 'react';
import {
  Users,
  MapPin,
  CheckCircle,
  Clock,
  XCircle,
  TrendingUp,
  CheckCircle2,
  FileSignature,
  DollarSign,
  Wallet,
  Calendar,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { dashboardAPI } from '../api/dashboard.api';
import { contractsAPI } from '../api/contracts.api';
import { exhibitionsAPI } from '../api/exhibitions.api';
import { StatsCard } from '../components/dashboard/StatsCard';
import { TrendChart } from '../components/dashboard/TrendChart';
import { CityChart } from '../components/dashboard/CityChart';
import { AgentsChart } from '../components/dashboard/AgentsChart';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { PageLoader } from '../components/ui/Loader';

export const Dashboard = () => {
  const [data, setData] = useState(null);
  const [contractsStats, setContractsStats] = useState(null);
  const [exhibitionsCount, setExhibitionsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const [dashResponse, contractsResponse, exhibitionsResponse] =
        await Promise.all([
          dashboardAPI.getFull(),
          contractsAPI.getAdminStats().catch(() => null),
          exhibitionsAPI.getAll(true).catch(() => []),
        ]);
      setData(dashResponse);
      setContractsStats(contractsResponse);
      setExhibitionsCount(exhibitionsResponse?.length || 0);
    } catch (error) {
      toast.error('فشل تحميل لوحة التحكم');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <PageLoader />;
  if (!data) return <div>لا توجد بيانات</div>;

  const { stats, agentsPerformance, cityAnalysis, dailyTrend } = data;

  return (
    <div className="space-y-6">
      {/* Exhibitions Card */}
      <div>
        <h3 className="text-sm font-bold text-gray-500 mb-3 uppercase">
          🎪 المعارض
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatsCard
            title="المعارض النشطة"
            value={exhibitionsCount}
            icon={Calendar}
            color="primary"
          />
        </div>
      </div>

      {/* Visits Stats */}
      <div>
        <h3 className="text-sm font-bold text-gray-500 mb-3 uppercase">
          📍 إحصائيات الزيارات
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatsCard
            title="إجمالي الزيارات"
            value={stats.totalVisits}
            icon={MapPin}
            color="primary"
          />
          <StatsCard
            title="زيارات اليوم"
            value={stats.todayVisits}
            icon={TrendingUp}
            color="purple"
          />
          <StatsCard
            title="زيارات الأسبوع"
            value={stats.weekVisits}
            icon={Users}
            color="primary"
          />
          <StatsCard
            title="مهتمون"
            value={stats.totalInterested}
            icon={CheckCircle}
            color="success"
          />
          <StatsCard
            title="متابعة"
            value={stats.totalFollowUp}
            icon={Clock}
            color="warning"
          />
          <StatsCard
            title="غير مهتم"
            value={stats.totalNotInterested}
            icon={XCircle}
            color="danger"
          />
        </div>
      </div>

      {/* Contracts Stats */}
      {contractsStats && (
        <div>
          <h3 className="text-sm font-bold text-gray-500 mb-3 uppercase">
            📑 إحصائيات العقود
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="إجمالي العقود"
              value={contractsStats.totalContracts}
              icon={FileSignature}
              color="primary"
            />
            <StatsCard
              title="مكتملة الدفع"
              value={contractsStats.fullyPaidContracts}
              icon={CheckCircle2}
              color="success"
            />
            <StatsCard
              title="قيد الدفع"
              value={contractsStats.partiallyPaidContracts}
              icon={Clock}
              color="warning"
            />
            <StatsCard
              title="غير مدفوعة"
              value={contractsStats.unpaidContracts}
              icon={XCircle}
              color="danger"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>
                  <DollarSign className="w-5 h-5 inline ml-2 text-green-600" />
                  الإيرادات بالدولار
                </CardTitle>
              </CardHeader>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">إجمالي العقود:</span>
                  <span className="font-bold">
                    ${contractsStats.totalRevenueUSD.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">المحصّل:</span>
                  <span className="font-bold text-green-600">
                    ${contractsStats.totalPaidUSD.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">المتبقي:</span>
                  <span className="font-bold text-red-600">
                    ${contractsStats.pendingUSD.toLocaleString()}
                  </span>
                </div>
                <div className="pt-3 border-t border-gray-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">نسبة التحصيل</span>
                    <span className="text-sm font-bold">
                      {contractsStats.collectionRateUSD}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all"
                      style={{ width: `${contractsStats.collectionRateUSD}%` }}
                    />
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  <Wallet className="w-5 h-5 inline ml-2 text-blue-600" />
                  الإيرادات بالليرة السورية
                </CardTitle>
              </CardHeader>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">إجمالي العقود:</span>
                  <span className="font-bold">
                    {contractsStats.totalRevenueSYP.toLocaleString()} ل.س
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">المحصّل:</span>
                  <span className="font-bold text-green-600">
                    {contractsStats.totalPaidSYP.toLocaleString()} ل.س
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">المتبقي:</span>
                  <span className="font-bold text-red-600">
                    {contractsStats.pendingSYP.toLocaleString()} ل.س
                  </span>
                </div>
                <div className="pt-3 border-t border-gray-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">نسبة التحصيل</span>
                    <span className="text-sm font-bold">
                      {contractsStats.collectionRateSYP}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${contractsStats.collectionRateSYP}%` }}
                    />
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      <TrendChart data={dailyTrend} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CityChart data={cityAnalysis} />
        <AgentsChart data={agentsPerformance} />
      </div>
    </div>
  );
};