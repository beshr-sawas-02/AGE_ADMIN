import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit2,
  Trash2,
  Calendar,
  Eye,
  EyeOff,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { exhibitionsAPI } from '../api/exhibitions.api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Loader } from '../components/ui/Loader';
import { Select } from '../components/ui/Input';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ExhibitionFormModal } from '../components/exhibitions/ExhibitionFormModal';
import { ExhibitionStatusBadge } from '../components/exhibitions/ExhibitionStatusBadge';

export const Exhibitions = () => {
  const [exhibitions, setExhibitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showActiveOnly, setShowActiveOnly] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExhibition, setEditingExhibition] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [hideTarget, setHideTarget] = useState(null);
  const [hiding, setHiding] = useState(false);

  const loadExhibitions = useCallback(async () => {
    try {
      setLoading(true);
      const response = await exhibitionsAPI.getAll(showActiveOnly);
      setExhibitions(response);
    } catch (error) {
      toast.error('فشل تحميل المعارض');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [showActiveOnly]);

  useEffect(() => {
    loadExhibitions();
  }, [loadExhibitions]);

  const handleAddNew = () => {
    setEditingExhibition(null);
    setIsFormOpen(true);
  };

  const handleEdit = (exhibition) => {
    setEditingExhibition(exhibition);
    setIsFormOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await exhibitionsAPI.delete(deleteTarget._id);
      toast.success('تم حذف المعرض ✅');
      setDeleteTarget(null);
      loadExhibitions();
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message || 'فشل الحذف';

      if (status === 409) {
        setHideTarget({ ...deleteTarget, conflictMessage: message });
        setDeleteTarget(null);
      } else {
        toast.error(message);
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleHide = async () => {
    if (!hideTarget) return;
    setHiding(true);

    try {
      await exhibitionsAPI.delete(hideTarget._id, true);
      toast.success('تم إخفاء المعرض ✅');
      setHideTarget(null);
      loadExhibitions();
    } catch (error) {
      toast.error(error.response?.data?.message || 'فشل الإخفاء');
    } finally {
      setHiding(false);
    }
  };

  if (loading) return <Loader size="lg" />;

  const activeCount = exhibitions.filter((e) => e.isActive).length;
  const inactiveCount = exhibitions.filter((e) => !e.isActive).length;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="!p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">إجمالي المعارض</p>
              <p className="text-2xl font-bold text-gray-800">{exhibitions.length}</p>
            </div>
            <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="!p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">النشطة</p>
              <p className="text-2xl font-bold text-green-600">{activeCount}</p>
            </div>
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-lg flex items-center justify-center">
              <Eye className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="!p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">المخفية</p>
              <p className="text-2xl font-bold text-red-600">{inactiveCount}</p>
            </div>
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-lg flex items-center justify-center">
              <EyeOff className="w-6 h-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Header + Filter */}
      <Card>
        <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800">قائمة المعارض</h3>
            <p className="text-sm text-gray-500">
              إدارة المعارض الخاصة بشركة BuildEx
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-44">
              <Select
                value={showActiveOnly ? 'active' : 'all'}
                onChange={(e) => setShowActiveOnly(e.target.value === 'active')}
                options={[
                  { value: 'all', label: 'الكل' },
                  { value: 'active', label: 'النشطة فقط' },
                ]}
              />
            </div>

            <Button onClick={handleAddNew}>
              <Plus className="w-4 h-4" />
              إضافة معرض
            </Button>
          </div>
        </div>

        {/* Empty State */}
        {exhibitions.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-10 h-10 text-gray-400" />
            </div>
            <h4 className="text-lg font-semibold text-gray-700 mb-2">
              لا يوجد معارض بعد
            </h4>
            <p className="text-sm text-gray-500 mb-6">
              ابدأ بإضافة أول معرض لشركتك
            </p>
            <Button onClick={handleAddNew}>
              <Plus className="w-4 h-4" />
              إضافة أول معرض
            </Button>
          </div>
        ) : (
          /* Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {exhibitions.map((exhibition) => (
              <div
                key={exhibition._id}
                className={`border rounded-xl p-5 transition-all ${
                  exhibition.isActive
                    ? 'border-gray-200 hover:border-primary-300 hover:shadow-md'
                    : 'border-gray-200 bg-gray-50 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-700 text-white rounded-xl flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-7 h-7" />
                  </div>
                  <ExhibitionStatusBadge isActive={exhibition.isActive} />
                </div>

                <h4 className="font-bold text-gray-800 text-lg mb-4 min-h-[28px]">
                  {exhibition.name}
                </h4>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-100">
                  <Link to={`/exhibitions/${exhibition._id}/visits`}>
                    <Button variant="outline" size="sm" className="w-full">
                      <Users className="w-3 h-3" />
                      الزيارات
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(exhibition)}
                  >
                    <Edit2 className="w-3 h-3" />
                    تعديل
                  </Button>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full mt-2 !text-red-600 hover:!bg-red-50"
                  onClick={() => setDeleteTarget(exhibition)}
                >
                  <Trash2 className="w-3 h-3" />
                  حذف
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Form Modal */}
      <ExhibitionFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingExhibition(null);
        }}
        onSuccess={loadExhibitions}
        exhibition={editingExhibition}
      />

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="حذف المعرض"
        message={
          deleteTarget
            ? `هل أنت متأكد من حذف معرض "${deleteTarget.name}"؟\nلا يمكن التراجع عن هذه العملية.`
            : ''
        }
        confirmText="نعم، احذف"
        variant="danger"
        loading={deleting}
      />

      {/* Hide Dialog */}
      <ConfirmDialog
        isOpen={!!hideTarget}
        onClose={() => setHideTarget(null)}
        onConfirm={handleHide}
        title="لا يمكن الحذف"
        message={
          hideTarget
            ? `${hideTarget.conflictMessage}\n\nهل تريد إخفاء المعرض بدلاً من حذفه؟\nسيختفي من قائمة المندوبين لكن البيانات المرتبطة ستبقى محفوظة.`
            : ''
        }
        confirmText="نعم، أخفِه"
        cancelText="إلغاء"
        variant="warning"
        loading={hiding}
      />
    </div>
  );
};