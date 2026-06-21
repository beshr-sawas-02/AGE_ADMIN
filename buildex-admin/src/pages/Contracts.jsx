import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Search,
  Filter,
  DollarSign,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { contractsAPI } from '../api/contracts.api';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import { Button } from '../components/ui/Button';
import { formatDateShort, truncate } from '../utils/helpers';
import { CURRENCY_SYMBOLS } from '../utils/constants';

const getPaymentStatus = (contract) => {
  const paid = contract.payments
    .filter((p) => p.paid)
    .reduce((sum, p) => sum + p.amount, 0);
  const percentage = contract.totalAmount > 0 ? (paid / contract.totalAmount) * 100 : 0;

  if (percentage === 0) return { label: 'غير مدفوع', variant: 'danger', percentage, paid };
  if (percentage >= 100) return { label: 'مكتمل', variant: 'success', percentage, paid };
  return { label: 'جزئي', variant: 'warning', percentage, paid };
};

export const Contracts = () => {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    currency: '',
    paymentStatus: '',
    agent: '',
  });

  const loadContracts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await contractsAPI.getAll();
      setContracts(response);
    } catch (error) {
      toast.error('فشل تحميل العقود');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContracts();
  }, [loadContracts]);

  const filteredContracts = contracts.filter((c) => {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const match =
        c.companyName?.toLowerCase().includes(q) ||
        c.commercialNumber?.toLowerCase().includes(q) ||
        c.ownerName?.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (filters.currency && c.currency !== filters.currency) return false;
    if (filters.agent && !c.agentName?.toLowerCase().includes(filters.agent.toLowerCase()))
      return false;
    if (filters.paymentStatus) {
      const status = getPaymentStatus(c);
      if (filters.paymentStatus === 'completed' && status.percentage < 100) return false;
      if (filters.paymentStatus === 'partial' && (status.percentage === 0 || status.percentage >= 100))
        return false;
      if (filters.paymentStatus === 'unpaid' && status.percentage > 0) return false;
    }
    return true;
  });

  const totalUSD = contracts
    .filter((c) => c.currency === 'USD')
    .reduce((sum, c) => sum + c.totalAmount, 0);
  const totalSYP = contracts
    .filter((c) => c.currency === 'SYP')
    .reduce((sum, c) => sum + c.totalAmount, 0);
  const fullyPaidCount = contracts.filter(
    (c) => getPaymentStatus(c).percentage >= 100
  ).length;
  const partialCount = contracts.filter((c) => {
    const p = getPaymentStatus(c).percentage;
    return p > 0 && p < 100;
  }).length;

  if (loading) return <Loader size="lg" />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="!p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-500">إجمالي العقود</p>
            <FileText className="w-5 h-5 text-primary-500" />
          </div>
          <p className="text-2xl font-bold text-gray-800">{contracts.length}</p>
        </Card>

        <Card className="!p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-500">إجمالي بالدولار</p>
            <DollarSign className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-2xl font-bold text-green-600">
            ${totalUSD.toLocaleString()}
          </p>
        </Card>

        <Card className="!p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-500">إجمالي بالليرة</p>
            <DollarSign className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-blue-600">
            {totalSYP.toLocaleString()} ل.س
          </p>
        </Card>

        <Card className="!p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-500">حالة العقود</p>
            <CheckCircle2 className="w-5 h-5 text-purple-500" />
          </div>
          <div className="flex gap-3 text-xs">
            <span className="text-green-600">✓ {fullyPaidCount}</span>
            <span className="text-yellow-600">⏳ {partialCount}</span>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-gray-600" />
          <h3 className="font-semibold text-gray-800">فلترة العقود</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute right-3 top-9 w-4 h-4 text-gray-400" />
            <Input
              label="بحث"
              placeholder="شركة، رقم تجاري..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="pr-9"
            />
          </div>

          <Select
            label="العملة"
            value={filters.currency}
            onChange={(e) => setFilters({ ...filters, currency: e.target.value })}
            options={[
              { value: '', label: 'الكل' },
              { value: 'USD', label: 'دولار أمريكي' },
              { value: 'SYP', label: 'ليرة سورية' },
            ]}
          />

          <Select
            label="حالة الدفع"
            value={filters.paymentStatus}
            onChange={(e) =>
              setFilters({ ...filters, paymentStatus: e.target.value })
            }
            options={[
              { value: '', label: 'الكل' },
              { value: 'completed', label: 'مكتمل' },
              { value: 'partial', label: 'جزئي' },
              { value: 'unpaid', label: 'غير مدفوع' },
            ]}
          />

          <Input
            label="المندوب"
            placeholder="اسم المندوب..."
            value={filters.agent}
            onChange={(e) => setFilters({ ...filters, agent: e.target.value })}
          />
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-bold text-gray-800 mb-4">
          العقود ({filteredContracts.length})
        </h3>

        <Table>
          <THead>
            <TR>
              <TH>الشركة</TH>
              <TH>المعرض</TH>
              <TH>صاحب الشركة</TH>
              <TH>المبلغ</TH>
              <TH>المدفوع</TH>
              <TH>التقدم</TH>
              <TH>الحالة</TH>
              <TH>المندوب</TH>
              <TH>التاريخ</TH>
              <TH>إجراءات</TH>
            </TR>
          </THead>
          <TBody>
            {filteredContracts.length === 0 ? (
              <TR>
                <TD className="text-center py-12 text-gray-400" colSpan={10}>
                  <FileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  لا توجد عقود مطابقة
                </TD>
              </TR>
            ) : (
              filteredContracts.map((contract) => {
                const status = getPaymentStatus(contract);
                const symbol = CURRENCY_SYMBOLS[contract.currency];

                return (
                  <TR key={contract._id}>
                    <TD>
                      <div className="font-medium">{truncate(contract.companyName, 25)}</div>
                      <div className="text-xs text-gray-500">
                        {contract.commercialNumber}
                      </div>
                    </TD>
                    <TD>
                      <span className="text-xs bg-primary-50 text-primary-700 px-2 py-1 rounded-full">
                        {typeof contract.exhibition === 'string'
                          ? '—'
                          : contract.exhibition?.name || '—'}
                      </span>
                    </TD>
                    <TD>
                      <div className="text-sm">{contract.ownerName}</div>
                      <div className="text-xs text-gray-500">{contract.ownerPhone}</div>
                    </TD>
                    <TD className="font-semibold">
                      {contract.totalAmount.toLocaleString()} {symbol}
                    </TD>
                    <TD className="text-green-600 font-medium">
                      {status.paid.toLocaleString()} {symbol}
                    </TD>
                    <TD>
                      <div className="flex items-center gap-2 min-w-[120px]">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all ${
                              status.percentage >= 100
                                ? 'bg-green-500'
                                : status.percentage > 0
                                ? 'bg-yellow-500'
                                : 'bg-red-500'
                            }`}
                            style={{ width: `${Math.min(status.percentage, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold w-10">
                          {Math.round(status.percentage)}%
                        </span>
                      </div>
                    </TD>
                    <TD>
                      <Badge variant={status.variant}>
                        {status.variant === 'success' && (
                          <CheckCircle2 className="w-3 h-3 inline ml-1" />
                        )}
                        {status.variant === 'warning' && (
                          <Clock className="w-3 h-3 inline ml-1" />
                        )}
                        {status.variant === 'danger' && (
                          <XCircle className="w-3 h-3 inline ml-1" />
                        )}
                        {status.label}
                      </Badge>
                    </TD>
                    <TD className="text-sm">{contract.agentName}</TD>
                    <TD className="text-gray-600 text-xs">
                      {formatDateShort(contract.contractDate)}
                    </TD>
                    <TD>
                      <Link to={`/contracts/${contract._id}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="w-3 h-3" />
                          عرض
                        </Button>
                      </Link>
                    </TD>
                  </TR>
                );
              })
            )}
          </TBody>
        </Table>
      </Card>
    </div>
  );
};