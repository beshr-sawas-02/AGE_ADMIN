import { useState, useEffect } from 'react';
import { Save, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { visitsAPI } from '../../api/visits.api';
import { exhibitionsAPI } from '../../api/exhibitions.api';
import { Modal } from '../ui/Modal';
import { Input, Select } from '../ui/Input';
import { Button } from '../ui/Button';
import { MultiSelect } from '../ui/MultiSelect';
import { VISIT_STATUS_OPTIONS } from '../../utils/constants';

export const EditVisitModal = ({ isOpen, onClose, onSuccess, visit }) => {
  const [formData, setFormData] = useState({
    companyName: '',
    contactPerson: '',
    phone: '',
    email: '',
    city: '',
    businessType: '',
    summary: '',
    status: '',
    visitDate: '',
    visitTime: '',
  });
  const [exhibitions, setExhibitions] = useState([]);
  const [selectedExhibitions, setSelectedExhibitions] = useState([]);
  const [loading, setLoading] = useState(false);

  // جلب المعارض النشطة عند فتح الـ Modal
  useEffect(() => {
    if (isOpen) {
      exhibitionsAPI
        .getAll(true)
        .then(setExhibitions)
        .catch((err) => console.error('فشل جلب المعارض:', err));
    }
  }, [isOpen]);

  useEffect(() => {
    if (visit) {
      setFormData({
        companyName: visit.companyName || '',
        contactPerson: visit.contactPerson || '',
        phone: visit.phone || '',
        email: visit.email || '',
        city: visit.city || '',
        businessType: visit.businessType || '',
        summary: visit.summary || '',
        status: visit.status || '',
        visitDate: visit.visitDate
          ? new Date(visit.visitDate).toISOString().split('T')[0]
          : '',
        visitTime: visit.visitTime || '',
      });

      // معالجة exhibitions (قد تكون populated أو IDs فقط)
      const exIds = (visit.exhibitions || []).map((ex) =>
        typeof ex === 'string' ? ex : ex._id
      );
      setSelectedExhibitions(exIds);
    }
  }, [visit]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.companyName.trim() || !formData.contactPerson.trim()) {
      toast.error('الاسم والمسؤول مطلوبان');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        companyName: formData.companyName.trim(),
        contactPerson: formData.contactPerson.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || undefined,
        city: formData.city.trim(),
        businessType: formData.businessType.trim(),
        summary: formData.summary.trim(),
        status: formData.status,
        visitDate: formData.visitDate || undefined,
        visitTime: formData.visitTime || undefined,
        exhibitions: selectedExhibitions,
      };

      await visitsAPI.update(visit._id, payload);
      toast.success('تم تحديث الزيارة بنجاح ✅');
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'فشل التحديث');
    } finally {
      setLoading(false);
    }
  };

  if (!visit) return null;

  const hasContract = !!visit.contract;
  const exhibitionOptions = exhibitions.map((ex) => ({
    value: ex._id,
    label: ex.name,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`تعديل زيارة: ${visit.companyName}`}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {hasContract && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-700 flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <strong>تنبيه:</strong> هذه الزيارة لها عقد مرتبط. لن تتمكن من تغيير
              حالتها من "مثبتة" إلا بعد حذف العقد أولاً.
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="اسم الشركة *"
            value={formData.companyName}
            onChange={(e) =>
              setFormData({ ...formData, companyName: e.target.value })
            }
          />
          <Input
            label="المسؤول *"
            value={formData.contactPerson}
            onChange={(e) =>
              setFormData({ ...formData, contactPerson: e.target.value })
            }
          />
          <Input
            label="رقم الهاتف"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <Input
            label="البريد الإلكتروني"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="info@company.com"
          />
          <Input
            label="المدينة"
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          />
          <Input
            label="نوع النشاط"
            value={formData.businessType}
            onChange={(e) =>
              setFormData({ ...formData, businessType: e.target.value })
            }
          />
          <Input
            label="تاريخ الزيارة"
            type="date"
            value={formData.visitDate}
            onChange={(e) =>
              setFormData({ ...formData, visitDate: e.target.value })
            }
          />
          <Input
            label="وقت الزيارة"
            type="time"
            value={formData.visitTime}
            onChange={(e) =>
              setFormData({ ...formData, visitTime: e.target.value })
            }
          />
        </div>

        <Select
          label="الحالة"
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          options={VISIT_STATUS_OPTIONS.filter((o) => o.value !== '')}
        />

        {/* Exhibitions Multi-Select */}
        <MultiSelect
          label="المعارض المهتمة بها"
          options={exhibitionOptions}
          value={selectedExhibitions}
          onChange={setSelectedExhibitions}
          placeholder="اختر معرضاً أو أكثر..."
          emptyMessage="لا توجد معارض نشطة"
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            ملخص الزيارة
          </label>
          <textarea
            value={formData.summary}
            onChange={(e) =>
              setFormData({ ...formData, summary: e.target.value })
            }
            rows={4}
            className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
          />
        </div>

        <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
          <Button type="submit" loading={loading} className="flex-1">
            <Save className="w-4 h-4" />
            حفظ التغييرات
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