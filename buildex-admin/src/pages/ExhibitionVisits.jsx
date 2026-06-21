import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowRight,
  Download,
  Calendar,
  Mail,
  FileText,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { exhibitionsAPI } from '../api/exhibitions.api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';
import { StatusBadge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import { ExhibitionStatusBadge } from '../components/exhibitions/ExhibitionStatusBadge';
import { formatDateShort, downloadFile, truncate } from '../utils/helpers';

export const ExhibitionVisits = () => {
  const { id } = useParams();
  const [exhibition, setExhibition] = useState(null);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [exhData, visitsData] = await Promise.all([
        exhibitionsAPI.getById(id),
        exhibitionsAPI.getVisits(id),
      ]);
      setExhibition(exhData);
      setVisits(visitsData);
    } catch (error) {
      toast.error('فشل تحميل البيانات');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await exhibitionsAPI.exportVisits(id);
      downloadFile(
        blob,
        `زيارات_${exhibition?.name || 'معرض'}_${Date.now()}.xlsx`
      );
      toast.success('تم التصدير بنجاح ✅');
    } catch (error) {
      toast.error('فشل التصدير');
      console.error(error);
    } finally {
      setExporting(false);
    }
  };

  if (loading) return <Loader size="lg" />;
  if (!exhibition) {
    return (
      <Card>
        <p className="text-center text-gray-500">المعرض غير موجود</p>
      </Card>
    );
  }

  // إحصائيات
  const interestedCount = visits.filter((v) => v.status === 'interested').length;
  const confirmedCount = visits.filter((v) => v.status === 'confirmed').length;
  const followUpCount = visits.filter((v) => v.status === 'follow_up').length;
  const withContractCount = visits.filter((v) => v.contract).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <Link
          to="/exhibitions"
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary-600 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          العودة للمعارض
        </Link>

        <Button
          variant="success"
          onClick={handleExport}
          loading={exporting}
          disabled={visits.length === 0}
        >
          <Download className="w-4 h-4" />
          تصدير Excel
        </Button>
      </div>

      {/* Exhibition Info */}
      <Card className="bg-gradient-to-br from-primary-50 to-white border-primary-200">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 text-white rounded-xl flex items-center justify-center flex-shrink-0">
              <Calendar className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-1">
                {exhibition.name}
              </h2>
              <p className="text-sm text-gray-500">
                {visits.length}{' '}
                {visits.length === 1 ? 'زيارة مرتبطة' : 'زيارة مرتبطة'}
              </p>
            </div>
          </div>

          <ExhibitionStatusBadge isActive={exhibition.isActive} />
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="!p-4">
          <p className="text-xs text-gray-500 mb-1">إجمالي الزيارات</p>
          <p className="text-2xl font-bold text-gray-800">{visits.length}</p>
        </Card>
        <Card className="!p-4">
          <p className="text-xs text-gray-500 mb-1">مهتم</p>
          <p className="text-2xl font-bold text-green-600">{interestedCount}</p>
        </Card>
        <Card className="!p-4">
          <p className="text-xs text-gray-500 mb-1">متابعة</p>
          <p className="text-2xl font-bold text-yellow-600">{followUpCount}</p>
        </Card>
        <Card className="!p-4">
          <p className="text-xs text-gray-500 mb-1">مثبتة</p>
          <p className="text-2xl font-bold text-purple-600">{confirmedCount}</p>
        </Card>
        <Card className="!p-4">
          <p className="text-xs text-gray-500 mb-1">عليها عقد</p>
          <p className="text-2xl font-bold text-blue-600">{withContractCount}</p>
        </Card>
      </div>

      {/* Visits Table */}
      <Card>
        <h3 className="text-lg font-bold text-gray-800 mb-4">
          الزيارات ({visits.length})
        </h3>

        {visits.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Calendar className="w-16 h-16 mx-auto mb-3 text-gray-300" />
            <p className="text-lg">لا توجد زيارات لهذا المعرض</p>
          </div>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>الشركة</TH>
                <TH>المسؤول</TH>
                <TH>الاتصال</TH>
                <TH>المدينة</TH>
                <TH>الحالة</TH>
                <TH>المندوب</TH>
                <TH>التاريخ</TH>
                <TH>العقد</TH>
              </TR>
            </THead>
            <TBody>
              {visits.map((visit) => {
                const contractId =
                  typeof visit.contract === 'string'
                    ? visit.contract
                    : visit.contract?._id;

                return (
                  <TR key={visit._id}>
                    <TD className="font-medium">
                      <div>{truncate(visit.companyName, 25)}</div>
                      <div className="text-xs text-gray-500">
                        {visit.businessType}
                      </div>
                    </TD>
                    <TD>{visit.contactPerson}</TD>
                    <TD>
                      <div className="text-xs space-y-1">
                        <div>{visit.phone}</div>
                        {visit.email && (
                          <div className="text-gray-500 flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {truncate(visit.email, 20)}
                          </div>
                        )}
                      </div>
                    </TD>
                    <TD>{visit.city}</TD>
                    <TD>
                      <StatusBadge status={visit.status} />
                    </TD>
                    <TD>{visit.agentName}</TD>
                    <TD className="text-xs text-gray-600">
                      <div>{formatDateShort(visit.visitDate)}</div>
                      <div className="text-gray-400">{visit.visitTime}</div>
                    </TD>
                    <TD>
                      {visit.contract ? (
                        <Link
                          to={`/contracts/${contractId}`}
                          className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-1 rounded-full hover:bg-green-100"
                        >
                          <FileText className="w-3 h-3" />
                          عرض
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
};