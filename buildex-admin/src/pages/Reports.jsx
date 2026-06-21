import { useEffect, useState, useCallback } from 'react';
import { FileText, Calendar, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { reportsAPI } from '../api/reports.api';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import { formatDate } from '../utils/helpers';

export const Reports = () => {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      const response = await reportsAPI.getAll();
      setReports(response);
    } catch (error) {
      toast.error('فشل تحميل التقارير');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  if (loading) return <Loader size="lg" />;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Reports List */}
      <div className="lg:col-span-1">
        <Card>
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            التقارير المرسلة ({reports.length})
          </h3>

          {reports.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <FileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>لا توجد تقارير مرسلة</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {reports.map((report) => (
                <button
                  key={report._id}
                  onClick={() => setSelectedReport(report)}
                  className={`w-full text-right p-4 rounded-lg border transition-all ${
                    selectedReport?._id === report._id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-gray-800 text-sm">
                      {report.agentName}
                    </h4>
                    <Badge variant="primary">{report.totalVisits} زيارة</Badge>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar className="w-3 h-3" />
                    <span>{formatDate(report.reportDate)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Report Details */}
      <div className="lg:col-span-2">
        {selectedReport ? (
          <Card>
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-1">
                  تقرير: {selectedReport.agentName}
                </h3>
                <p className="text-sm text-gray-500">
                  📅 {formatDate(selectedReport.reportDate)}
                </p>
              </div>
              <Badge variant="success">مرسل</Badge>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-3 mb-6">
              <div className="bg-blue-50 p-3 rounded-lg text-center">
                <p className="text-xs text-blue-600 mb-1">الإجمالي</p>
                <p className="text-2xl font-bold text-blue-700">
                  {selectedReport.totalVisits}
                </p>
              </div>
              <div className="bg-green-50 p-3 rounded-lg text-center">
                <p className="text-xs text-green-600 mb-1">مهتم</p>
                <p className="text-2xl font-bold text-green-700">
                  {selectedReport.interested}
                </p>
              </div>
              <div className="bg-yellow-50 p-3 rounded-lg text-center">
                <p className="text-xs text-yellow-600 mb-1">متابعة</p>
                <p className="text-2xl font-bold text-yellow-700">
                  {selectedReport.followUp}
                </p>
              </div>
              <div className="bg-red-50 p-3 rounded-lg text-center">
                <p className="text-xs text-red-600 mb-1">غير مهتم</p>
                <p className="text-2xl font-bold text-red-700">
                  {selectedReport.notInterested}
                </p>
              </div>
            </div>

            {/* Smart Summary */}
            {selectedReport.smartSummary && (
              <div className="mb-4">
                <h4 className="font-semibold text-gray-800 mb-2">📋 الملخص الذكي:</h4>
                <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap text-sm text-gray-700 font-mono">
                  {selectedReport.smartSummary}
                </div>
              </div>
            )}

            {/* Notes */}
            {selectedReport.notes && (
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">📝 ملاحظات:</h4>
                <div className="bg-yellow-50 border-r-4 border-yellow-400 p-4 rounded text-sm text-gray-700">
                  {selectedReport.notes}
                </div>
              </div>
            )}
          </Card>
        ) : (
          <Card className="h-full flex items-center justify-center min-h-[400px]">
            <div className="text-center text-gray-400">
              <Eye className="w-16 h-16 mx-auto mb-3 text-gray-300" />
              <p className="text-lg">اختر تقريراً من القائمة لعرض التفاصيل</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};