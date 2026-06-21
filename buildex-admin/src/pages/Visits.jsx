import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Download, Search, Filter, Edit2, Mail, FileText, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { visitsAPI } from '../api/visits.api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';
import { StatusBadge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import { formatDateShort, downloadFile, truncate } from '../utils/helpers';
import { PERIOD_OPTIONS, VISIT_STATUS_OPTIONS } from '../utils/constants';
import { EditVisitModal } from '../components/visits/EditVisitModal';

export const Visits = () => {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [editingVisit, setEditingVisit] = useState(null);
  const [filters, setFilters] = useState({
    period: 'all',
    status: '',
    city: '',
  });

  const loadVisits = useCallback(async () => {
    try {
      setLoading(true);
      const cleanFilters = {};
      if (filters.period && filters.period !== 'all') cleanFilters.period = filters.period;
      if (filters.status) cleanFilters.status = filters.status;
      if (filters.city) cleanFilters.city = filters.city;

      const response = await visitsAPI.getAll(cleanFilters);
      setVisits(response);
    } catch (error) {
      toast.error('فشل تحميل الزيارات');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [filters.period, filters.status, filters.city]);

  useEffect(() => {
    loadVisits();
  }, [filters.period, filters.status, loadVisits]);

  const handleExport = async () => {
    try {
      setExporting(true);
      const cleanFilters = {};
      if (filters.period && filters.period !== 'all') cleanFilters.period = filters.period;
      if (filters.status) cleanFilters.status = filters.status;
      if (filters.city) cleanFilters.city = filters.city;

      const blob = await visitsAPI.exportAll(cleanFilters);
      downloadFile(blob, `جميع_الزيارات_${Date.now()}.xlsx`);
      toast.success('تم التصدير بنجاح');
    } catch (error) {
      toast.error('فشل التصدير');
      console.error(error);
    } finally {
      setExporting(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadVisits();
  };

  const confirmedCount = visits.filter((v) => v.status === 'confirmed').length;
  const withContractCount = visits.filter((v) => v.contract).length;

  return (
    <div className="space-y-6">
      {visits.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="!p-4">
            <p className="text-xs text-gray-500 mb-1">إجمالي الزيارات</p>
            <p className="text-2xl font-bold text-gray-800">{visits.length}</p>
          </Card>
          <Card className="!p-4">
            <p className="text-xs text-gray-500 mb-1">مثبتة ✅</p>
            <p className="text-2xl font-bold text-purple-600">{confirmedCount}</p>
          </Card>
          <Card className="!p-4">
            <p className="text-xs text-gray-500 mb-1">عليها عقد</p>
            <p className="text-2xl font-bold text-green-600">{withContractCount}</p>
          </Card>
          <Card className="!p-4">
            <p className="text-xs text-gray-500 mb-1">جاهزة لعقد</p>
            <p className="text-2xl font-bold text-blue-600">
              {confirmedCount - withContractCount}
            </p>
          </Card>
        </div>
      )}

      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-gray-600" />
          <h3 className="font-semibold text-gray-800">فلترة الزيارات</h3>
        </div>

        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Select
            label="الفترة"
            value={filters.period}
            onChange={(e) => setFilters({ ...filters, period: e.target.value })}
            options={PERIOD_OPTIONS}
          />

          <Select
            label="الحالة"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            options={VISIT_STATUS_OPTIONS}
          />

          <Input
            label="المدينة"
            placeholder="بحث بالمدينة..."
            value={filters.city}
            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
          />

          <div className="flex items-end gap-2">
            <Button type="submit" className="flex-1">
              <Search className="w-4 h-4" />
              بحث
            </Button>
            <Button
              type="button"
              variant="success"
              onClick={handleExport}
              loading={exporting}
            >
              <Download className="w-4 h-4" />
              Excel
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">
            الزيارات ({visits.length})
          </h3>
        </div>

        {loading ? (
          <Loader />
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>الشركة</TH>
                <TH>المسؤول</TH>
                <TH>المعارض</TH>
                <TH>الاتصال</TH>
                <TH>المدينة</TH>
                <TH>الحالة</TH>
                <TH>المندوب</TH>
                <TH>التاريخ</TH>
                <TH>العقد</TH>
                <TH>إجراءات</TH>
              </TR>
            </THead>
            <TBody>
              {visits.length === 0 ? (
                <TR>
                  <TD className="text-center py-8 text-gray-400" colSpan={10}>
                    لا توجد زيارات مطابقة للفلترة
                  </TD>
                </TR>
              ) : (
                visits.map((visit) => {
                  const contractId =
                    typeof visit.contract === 'string'
                      ? visit.contract
                      : visit.contract?._id;

                  return (
                    <TR key={visit._id}>
                      <TD className="font-medium">
                        <div>
                          <div>{truncate(visit.companyName, 25)}</div>
                          <div className="text-xs text-gray-500">
                            {visit.businessType}
                          </div>
                        </div>
                      </TD>
                      <TD>{visit.contactPerson}</TD>
                      <TD>
                        {visit.exhibitions && visit.exhibitions.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {visit.exhibitions.slice(0, 2).map((ex) => (
                              <span
                                key={typeof ex === 'string' ? ex : ex._id}
                                className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full"
                              >
                                {typeof ex === 'string' ? '...' : ex.name}
                              </span>
                            ))}
                            {visit.exhibitions.length > 2 && (
                              <span className="text-xs text-gray-500">
                                +{visit.exhibitions.length - 2}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </TD>
                      <TD>
                        <div className="text-xs space-y-1">
                          <div className="text-gray-700">{visit.phone}</div>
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
                      <TD className="text-gray-600 text-xs">
                        <div>{formatDateShort(visit.visitDate)}</div>
                        <div className="text-gray-400">{visit.visitTime}</div>
                      </TD>
                      <TD>
                        {visit.contract ? (
                          <Link
                            to={`/contracts/${contractId}`}
                            className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-1 rounded-full hover:bg-green-100 transition-colors"
                          >
                            <FileText className="w-3 h-3" />
                            عرض العقد
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        ) : visit.status === 'confirmed' ? (
                          <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                            جاهزة لعقد
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </TD>
                      <TD>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingVisit(visit)}
                        >
                          <Edit2 className="w-3 h-3" />
                          تعديل
                        </Button>
                      </TD>
                    </TR>
                  );
                })
              )}
            </TBody>
          </Table>
        )}
      </Card>

      <EditVisitModal
        isOpen={!!editingVisit}
        onClose={() => setEditingVisit(null)}
        onSuccess={loadVisits}
        visit={editingVisit}
      />
    </div>
  );
};