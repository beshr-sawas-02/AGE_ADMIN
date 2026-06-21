import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { exhibitionsAPI } from '../../api/exhibitions.api';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

export const ExhibitionFormModal = ({
  isOpen,
  onClose,
  onSuccess,
  exhibition = null,
}) => {
  const isEditing = !!exhibition;

  const [formData, setFormData] = useState({
    name: '',
    isActive: true,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (exhibition) {
      setFormData({
        name: exhibition.name || '',
        isActive: exhibition.isActive !== undefined ? exhibition.isActive : true,
      });
    } else {
      setFormData({
        name: '',
        isActive: true,
      });
    }
  }, [exhibition, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('اسم المعرض مطلوب');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name.trim(),
        isActive: formData.isActive,
      };

      if (isEditing) {
        await exhibitionsAPI.update(exhibition._id, payload);
        toast.success('تم تحديث المعرض بنجاح ✅');
      } else {
        await exhibitionsAPI.create(payload);
        toast.success('تم إنشاء المعرض بنجاح ✅');
      }

      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'فشلت العملية');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `تعديل: ${exhibition?.name}` : 'إضافة معرض جديد'}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="اسم المعرض *"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="مثال: معرض البناء والتشييد 2026"
          autoFocus
        />

        {/* Active Toggle */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="font-medium text-gray-800 text-sm">حالة المعرض</p>
            <p className="text-xs text-gray-500">
              {formData.isActive
                ? 'المعرض نشط ومرئي للمندوبين'
                : 'المعرض مخفي ولا يظهر للمندوبين'}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setFormData({ ...formData, isActive: !formData.isActive })
            }
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              formData.isActive ? 'bg-green-500' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                formData.isActive ? 'translate-x-1' : 'translate-x-6'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
          <Button type="submit" loading={loading} className="flex-1">
            <Save className="w-4 h-4" />
            {isEditing ? 'حفظ التغييرات' : 'إنشاء المعرض'}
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