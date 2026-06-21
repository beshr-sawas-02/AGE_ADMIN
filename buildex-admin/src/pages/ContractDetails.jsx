import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowRight,
  Edit2,
  Trash2,
  CheckCircle2,
  Circle,
  Building2,
  User,
  Phone,
  Mail,
  FileBadge,
  DollarSign,
  Calendar,
  StickyNote,
  Loader as LoaderIcon,
  Printer,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { contractsAPI } from '../api/contracts.api';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import { ContractFormModal } from '../components/contracts/ContractFormModal';
import { ContractPrintTemplate } from '../components/contracts/ContractPrintTemplate';
import { generateContractPDF } from '../utils/pdfGenerator';
import { formatDate } from '../utils/helpers';
import { CURRENCY_SYMBOLS } from '../utils/constants';

export const ContractDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [togglingPayment, setTogglingPayment] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [printing, setPrinting] = useState(false);

  const loadContract = useCallback(async () => {
    try {
      setLoading(true);
      const response = await contractsAPI.getById(id);
      setContract(response);
    } catch (error) {
      toast.error('فشل تحميل العقد');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadContract();
  }, [loadContract]);

  const handleTogglePayment = async (paymentIndex, currentPaid) => {
    setTogglingPayment(paymentIndex);
    try {
      await contractsAPI.updatePaymentStatus(id, paymentIndex, {
        paid: !currentPaid,
      });
      toast.success(currentPaid ? 'تم إلغاء الدفع' : 'تم تأكيد الدفع ✅');
      loadContract();
    } catch (error) {
      toast.error(error.response?.data?.message || 'فشل تغيير حالة الدفعة');
    } finally {
      setTogglingPayment(null);
    }
  };

  const handleDelete = async () => {
    if (
      !confirm(
        `⚠️ هل أنت متأكد من حذف عقد "${contract.companyName}"؟\nسيتم إزالة الربط من الزيارة.`
      )
    )
      return;

    setDeleting(true);
    try {
      await contractsAPI.delete(id);
      toast.success('تم حذف العقد');
      navigate('/contracts');
    } catch (error) {
      toast.error(error.response?.data?.message || 'فشل الحذف');
      setDeleting(false);
    }
  };

  const handlePrint = async () => {
    if (!contract) return;
    setPrinting(true);
    try {
      const fileName = `عقد_${contract.companyName}_${new Date().getTime()}`;
      await generateContractPDF('contract-print-template', fileName);
      toast.success('تم تحميل العقد بنجاح ✅');
    } catch (error) {
      toast.error('فشل توليد الـ PDF');
      console.error(error);
    } finally {
      setPrinting(false);
    }
  };

  if (loading) return <Loader size="lg" />;
  if (!contract) {
    return (
      <Card>
        <p className="text-center text-gray-500">العقد غير موجود</p>
      </Card>
    );
  }

  const symbol = CURRENCY_SYMBOLS[contract.currency];
  const totalPaid = contract.payments
    .filter((p) => p.paid)
    .reduce((sum, p) => sum + p.amount, 0);
  const remaining = contract.totalAmount - totalPaid;
  const percentage = (totalPaid / contract.totalAmount) * 100;

  const visitId =
    typeof contract.visit === 'string' ? contract.visit : contract.visit?._id;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/contracts"
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary-600 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          العودة لقائمة العقود
        </Link>

        <div className="flex gap-2">
          <Button variant="success" onClick={handlePrint} loading={printing}>
            <Printer className="w-4 h-4" />
            تحميل PDF
          </Button>
          <Button variant="outline" onClick={() => setIsEditModalOpen(true)}>
            <Edit2 className="w-4 h-4" />
            تعديل
          </Button>
          <Button variant="danger" onClick={handleDelete} loading={deleting}>
            <Trash2 className="w-4 h-4" />
            حذف
          </Button>
        </div>
      </div>

      <Card className="bg-gradient-to-br from-primary-50 to-white border-primary-200">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">
              {contract.companyName}
            </h2>
            <p className="text-sm text-gray-500 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              تاريخ العقد: {formatDate(contract.contractDate)}
            </p>
          </div>
          <div className="text-left">
            <p className="text-xs text-gray-500 mb-1">المبلغ الإجمالي</p>
            <p className="text-3xl font-bold text-primary-700">
              {contract.totalAmount.toLocaleString()} {symbol}
            </p>
          </div>
        </div>

        <div className="mt-4 bg-white rounded-lg p-4 border border-gray-100">
          <div className="flex items-center justify-between mb-2 text-sm">
            <span className="text-gray-600">نسبة التحصيل</span>
            <span className="font-bold text-gray-800">{Math.round(percentage)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
            <div
              className={`h-3 rounded-full transition-all ${
                percentage >= 100
                  ? 'bg-green-500'
                  : percentage > 0
                  ? 'bg-yellow-500'
                  : 'bg-red-500'
              }`}
              style={{ width: `${Math.min(percentage, 100)}%` }}
            />
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-xs text-gray-500">المدفوع</p>
              <p className="font-bold text-green-600">
                {totalPaid.toLocaleString()} {symbol}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">المتبقي</p>
              <p className="font-bold text-red-600">
                {remaining.toLocaleString()} {symbol}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">عدد الدفعات</p>
              <p className="font-bold text-gray-800">
                {contract.payments.filter((p) => p.paid).length} /{' '}
                {contract.payments.length}
              </p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>
              <Building2 className="w-5 h-5 inline ml-2" />
              بيانات الشركة
            </CardTitle>
          </CardHeader>

          <div className="space-y-3 text-sm">
            <InfoRow icon={User} label="صاحب الشركة" value={contract.ownerName} />
            <InfoRow icon={Phone} label="الهاتف" value={contract.ownerPhone} />
            {contract.email && (
              <InfoRow icon={Mail} label="البريد" value={contract.email} />
            )}
            <InfoRow
              icon={FileBadge}
              label="الرقم التجاري"
              value={contract.commercialNumber}
            />
            <InfoRow
              icon={FileBadge}
              label="السجل التجاري"
              value={contract.commercialRegister}
            />
            <InfoRow
              icon={Building2}
              label="نوع النشاط"
              value={contract.businessType}
            />
            {contract.exhibition && (
              <InfoRow
                icon={Calendar}
                label="المعرض"
                value={
                  typeof contract.exhibition === 'string'
                    ? contract.exhibition
                    : contract.exhibition.name
                }
              />
            )}
            <InfoRow icon={User} label="المندوب" value={contract.agentName} />
            {visitId && (
              <div className="pt-3 border-t border-gray-100">
                <Link
                  to="/visits"
                  className="text-xs text-primary-600 hover:underline"
                >
                  ← الزيارة المرتبطة
                </Link>
              </div>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              <DollarSign className="w-5 h-5 inline ml-2" />
              الدفعات ({contract.payments.length})
            </CardTitle>
          </CardHeader>

          <div className="space-y-2">
            {contract.payments.map((payment, index) => {
              const isToggling = togglingPayment === index;
              return (
                <div
                  key={index}
                  className={`flex items-center gap-3 p-4 rounded-lg border transition-all ${
                    payment.paid
                      ? 'bg-green-50 border-green-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <button
                    onClick={() => handleTogglePayment(index, payment.paid)}
                    disabled={isToggling}
                    className="flex-shrink-0 disabled:opacity-50"
                    title={payment.paid ? 'إلغاء الدفع' : 'تأكيد الدفع'}
                  >
                    {isToggling ? (
                      <LoaderIcon className="w-6 h-6 text-gray-400 animate-spin" />
                    ) : payment.paid ? (
                      <CheckCircle2 className="w-6 h-6 text-green-600 hover:text-green-700" />
                    ) : (
                      <Circle className="w-6 h-6 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-gray-500">
                        دفعة #{index + 1}
                      </span>
                      {payment.paid ? (
                        <Badge variant="success">مدفوع</Badge>
                      ) : (
                        <Badge variant="default">غير مدفوع</Badge>
                      )}
                    </div>
                    <p className="font-bold text-lg">
                      {payment.amount.toLocaleString()} {symbol}
                    </p>
                    {payment.note && (
                      <p className="text-xs text-gray-500 mt-1">📝 {payment.note}</p>
                    )}
                    {payment.paid && payment.paidAt && (
                      <p className="text-xs text-green-600 mt-1">
                        ✓ دُفعت في {formatDate(payment.paidAt)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500 text-center">
            💡 اضغط على الدائرة لتغيير حالة الدفع
          </div>
        </Card>
      </div>

      {contract.notes && (
        <Card>
          <CardHeader>
            <CardTitle>
              <StickyNote className="w-5 h-5 inline ml-2" />
              ملاحظات
            </CardTitle>
          </CardHeader>
          <p className="text-gray-700 whitespace-pre-wrap">{contract.notes}</p>
        </Card>
      )}

      <ContractFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={loadContract}
        contract={contract}
      />

      <ContractPrintTemplate contract={contract} id="contract-print-template" />
    </div>
  );
};

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-2">
    <Icon className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
    <div className="flex-1 min-w-0">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-medium text-gray-800 break-words">{value}</p>
    </div>
  </div>
);