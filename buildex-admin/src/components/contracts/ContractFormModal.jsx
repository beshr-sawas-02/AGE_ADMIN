import { useState, useEffect } from 'react';
import { Save, Plus, Trash2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { contractsAPI } from '../../api/contracts.api';
import { exhibitionsAPI } from '../../api/exhibitions.api';
import { Modal } from '../ui/Modal';
import { Input, Select } from '../ui/Input';
import { Button } from '../ui/Button';
import { CURRENCY, CURRENCY_LABELS } from '../../utils/constants';

const emptyPayment = { amount: 0, paid: false, note: '' };

export const ContractFormModal = ({
  isOpen,
  onClose,
  onSuccess,
  contract = null,
  visitId = null,
  visitData = null,
}) => {
  const isEditing = !!contract;

  const [formData, setFormData] = useState({
    companyName: '',
    ownerName: '',
    ownerPhone: '',
    email: '',
    commercialNumber: '',
    commercialRegister: '',
    businessType: '',
    totalAmount: 0,
    currency: CURRENCY.USD,
    notes: '',
  });
  const [payments, setPayments] = useState([{ ...emptyPayment }]);
  const [loading, setLoading] = useState(false);
  const [exhibitions, setExhibitions] = useState([]);
  const [exhibitionId, setExhibitionId] = useState('');

  // جلب المعارض النشطة
  useEffect(() => {
    if (isOpen) {
      exhibitionsAPI
        .getAll(true)
        .then(setExhibitions)
        .catch((err) => console.error('فشل جلب المعارض:', err));
    }
  }, [isOpen]);

  // تعيين المعرض عند التعديل
  useEffect(() => {
    if (contract?.exhibition) {
      const exId =
        typeof contract.exhibition === 'string'
          ? contract.exhibition
          : contract.exhibition._id;
      setExhibitionId(exId);
    } else {
      setExhibitionId('');
    }
  }, [contract]);

  useEffect(() => {
    if (contract) {
      setFormData({
        companyName: contract.companyName || '',
        ownerName: contract.ownerName || '',
        ownerPhone: contract.ownerPhone || '',
        email: contract.email || '',
        commercialNumber: contract.commercialNumber || '',
        commercialRegister: contract.commercialRegister || '',
        businessType: contract.businessType || '',
        totalAmount: contract.totalAmount || 0,
        currency: contract.currency || CURRENCY.USD,
        notes: contract.notes || '',
      });
      setPayments(
        contract.payments?.length
          ? contract.payments.map((p) => ({
              amount: p.amount,
              paid: p.paid || false,
              note: p.note || '',
            }))
          : [{ ...emptyPayment }]
      );
    } else if (visitData) {
      setFormData({
        companyName: visitData.companyName || '',
        ownerName: visitData.contactPerson || '',
        ownerPhone: visitData.phone || '',
        email: visitData.email || '',
        commercialNumber: '',
        commercialRegister: '',
        businessType: visitData.businessType || '',
        totalAmount: 0,
        currency: CURRENCY.USD,
        notes: '',
      });
      setPayments([{ ...emptyPayment }]);
    }
  }, [contract, visitData]);

  const sumPayments = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const isBalanced = Math.abs(sumPayments - Number(formData.totalAmount)) < 0.01;

  const addPayment = () => {
    setPayments([...payments, { ...emptyPayment }]);
  };

  const removePayment = (index) => {
    if (payments.length === 1) {
      toast.error('يجب أن يكون هناك دفعة واحدة على الأقل');
      return;
    }
    setPayments(payments.filter((_, i) => i !== index));
  };

  const updatePayment = (index, field, value) => {
    const newPayments = [...payments];
    newPayments[index] = { ...newPayments[index], [field]: value };
    setPayments(newPayments);
  };

  const splitEqually = () => {
    const total = Number(formData.totalAmount);
    if (!total || payments.length === 0) {
      toast.error('أدخل المبلغ الإجمالي أولاً');
      return;
    }
    const each = total / payments.length;
    setPayments(payments.map((p) => ({ ...p, amount: each })));
    toast.success('تم التقسيم بالتساوي');
  };

  const validate = () => {
    if (!formData.companyName.trim()) return 'اسم الشركة مطلوب';
    if (!exhibitionId) return 'يجب اختيار المعرض';
    if (!formData.ownerName.trim()) return 'اسم صاحب الشركة مطلوب';
    if (!formData.ownerPhone.trim()) return 'رقم الهاتف مطلوب';
    if (!formData.commercialNumber.trim()) return 'الرقم التجاري مطلوب';
    if (!formData.commercialRegister.trim()) return 'السجل التجاري مطلوب';
    if (!formData.businessType.trim()) return 'نوع النشاط مطلوب';
    if (Number(formData.totalAmount) <= 0)
      return 'المبلغ الإجمالي يجب أن يكون أكبر من صفر';
    if (!isBalanced)
      return `مجموع الدفعات (${sumPayments}) لا يساوي المبلغ الإجمالي (${formData.totalAmount})`;
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        totalAmount: Number(formData.totalAmount),
        exhibitionId,
        email: formData.email.trim() || undefined,
        notes: formData.notes.trim() || undefined,
        payments: payments.map((p) => ({
          amount: Number(p.amount),
          paid: p.paid,
          note: p.note?.trim() || undefined,
        })),
      };

      if (isEditing) {
        await contractsAPI.update(contract._id, payload);
        toast.success('تم تحديث العقد بنجاح ✅');
      } else {
        payload.visitId = visitId;
        await contractsAPI.create(payload);
        toast.success('تم إنشاء العقد بنجاح ✅');
      }

      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشلت العملية');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `تعديل عقد: ${contract?.companyName}` : 'إنشاء عقد جديد'}
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Company Info */}
        <div>
          <h4 className="font-bold text-gray-800 mb-3 text-sm">📋 بيانات الشركة</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              label="اسم الشركة *"
              value={formData.companyName}
              onChange={(e) =>
                setFormData({ ...formData, companyName: e.target.value })
              }
            />
            <Input
              label="اسم صاحب الشركة *"
              value={formData.ownerName}
              onChange={(e) =>
                setFormData({ ...formData, ownerName: e.target.value })
              }
            />
            <Input
              label="رقم هاتف صاحب الشركة *"
              value={formData.ownerPhone}
              onChange={(e) =>
                setFormData({ ...formData, ownerPhone: e.target.value })
              }
            />
            <Input
              label="البريد الإلكتروني"
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
            <Input
              label="الرقم التجاري *"
              value={formData.commercialNumber}
              onChange={(e) =>
                setFormData({ ...formData, commercialNumber: e.target.value })
              }
            />
            <Input
              label="السجل التجاري *"
              value={formData.commercialRegister}
              onChange={(e) =>
                setFormData({ ...formData, commercialRegister: e.target.value })
              }
            />
            <Input
              label="نوع النشاط *"
              value={formData.businessType}
              onChange={(e) =>
                setFormData({ ...formData, businessType: e.target.value })
              }
            />
          </div>
        </div>

        {/* Exhibition Selection */}
        <div>
          <h4 className="font-bold text-gray-800 mb-3 text-sm">🎪 المعرض</h4>
          <Select
            label="اختر المعرض *"
            value={exhibitionId}
            onChange={(e) => setExhibitionId(e.target.value)}
            options={[
              { value: '', label: '-- اختر معرضاً --' },
              ...exhibitions.map((ex) => ({
                value: ex._id,
                label: ex.name,
              })),
            ]}
          />
          {exhibitions.length === 0 && (
            <p className="text-xs text-amber-600 mt-1">
              ⚠️ لا توجد معارض نشطة. أضف معرضاً أولاً من صفحة المعارض.
            </p>
          )}
        </div>

        {/* Financial Info */}
        <div>
          <h4 className="font-bold text-gray-800 mb-3 text-sm">💰 البيانات المالية</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              label="المبلغ الإجمالي *"
              type="number"
              min="0"
              step="0.01"
              value={formData.totalAmount}
              onChange={(e) =>
                setFormData({ ...formData, totalAmount: e.target.value })
              }
            />
            <Select
              label="العملة *"
              value={formData.currency}
              onChange={(e) =>
                setFormData({ ...formData, currency: e.target.value })
              }
              options={[
                { value: CURRENCY.USD, label: CURRENCY_LABELS.USD },
                { value: CURRENCY.SYP, label: CURRENCY_LABELS.SYP },
              ]}
            />
          </div>
        </div>

        {/* Payments */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-bold text-gray-800 text-sm">💵 الدفعات</h4>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={splitEqually}
              >
                تقسيم بالتساوي
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={addPayment}>
                <Plus className="w-3 h-3" />
                دفعة
              </Button>
            </div>
          </div>

          <div className="space-y-2 mb-3">
            {payments.map((payment, index) => (
              <div
                key={index}
                className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"
              >
                <span className="text-sm font-medium text-gray-500 w-12">
                  #{index + 1}
                </span>
                <input
                  type="number"
                  step="0.01"
                  placeholder="المبلغ"
                  value={payment.amount}
                  onChange={(e) => updatePayment(index, 'amount', e.target.value)}
                  className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="ملاحظة (اختياري)"
                  value={payment.note}
                  onChange={(e) => updatePayment(index, 'note', e.target.value)}
                  className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                />
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={payment.paid}
                    onChange={(e) =>
                      updatePayment(index, 'paid', e.target.checked)
                    }
                    className="w-4 h-4 cursor-pointer"
                  />
                  <span>مدفوع</span>
                </label>
                <button
                  type="button"
                  onClick={() => removePayment(index)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="حذف الدفعة"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Balance Check */}
          <div
            className={`p-3 rounded-lg flex items-center gap-2 text-sm ${
              isBalanced
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {!isBalanced && <AlertTriangle className="w-4 h-4" />}
            <span>
              مجموع الدفعات: <strong>{sumPayments.toFixed(2)}</strong> /{' '}
              {Number(formData.totalAmount).toFixed(2)}
              {isBalanced ? ' ✓ متوازن' : ' — غير متطابق'}
            </span>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            ملاحظات (اختياري)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={3}
            className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none resize-none"
            placeholder="أي ملاحظات على العقد..."
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
          <Button
            type="submit"
            loading={loading}
            disabled={!isBalanced}
            className="flex-1"
          >
            <Save className="w-4 h-4" />
            {isEditing ? 'حفظ التغييرات' : 'إنشاء العقد'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            إلغاء
          </Button>
        </div>
      </form>
    </Modal>
  );
};