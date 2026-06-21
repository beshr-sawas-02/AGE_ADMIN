import { useEffect, useState, useCallback } from 'react';
import { UserX, UserCheck, Mail, Phone, UserPlus, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { usersAPI } from '../api/users.api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import { AddAgentModal } from '../components/agents/AddAgentModal';
import { EditAgentModal } from '../components/agents/EditAgentModal';

export const Agents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState(null);

  const loadAgents = useCallback(async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getAll();
      setAgents(response);
    } catch (error) {
      toast.error('فشل تحميل المندوبين');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAgents();
  }, [loadAgents]);

  const handleToggleStatus = async (agent) => {
    const action = agent.isActive ? 'تعطيل' : 'تفعيل';
    if (!confirm(`هل أنت متأكد من ${action} حساب ${agent.name}؟`)) return;

    try {
      if (agent.isActive) {
        await usersAPI.deactivate(agent._id);
      } else {
        await usersAPI.update(agent._id, { isActive: true });
      }
      toast.success(`تم ${action} الحساب بنجاح`);
      loadAgents();
    } catch (error) {
      toast.error(`فشل ${action} الحساب`);
      console.error(error);
    }
  };

  if (loading) return <Loader size="lg" />;

  const activeCount = agents.filter((a) => a.isActive).length;
  const inactiveCount = agents.filter((a) => !a.isActive).length;

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="!p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">إجمالي المندوبين</p>
              <p className="text-2xl font-bold text-gray-800">{agents.length}</p>
            </div>
            <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-lg flex items-center justify-center">
              <UserPlus className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="!p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">النشطين</p>
              <p className="text-2xl font-bold text-green-600">{activeCount}</p>
            </div>
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-lg flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="!p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">المعطلين</p>
              <p className="text-2xl font-bold text-red-600">{inactiveCount}</p>
            </div>
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-lg flex items-center justify-center">
              <UserX className="w-6 h-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Agents List */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              قائمة المندوبين ({agents.length})
            </h3>
            <p className="text-sm text-gray-500">
              إدارة حسابات المندوبين النشطة والمعطلة
            </p>
          </div>

          <Button onClick={() => setIsAddModalOpen(true)}>
            <UserPlus className="w-4 h-4" />
            إضافة مندوب جديد
          </Button>
        </div>

        {agents.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserPlus className="w-10 h-10 text-gray-400" />
            </div>
            <h4 className="text-lg font-semibold text-gray-700 mb-2">
              لا يوجد مندوبين مسجلين
            </h4>
            <p className="text-sm text-gray-500 mb-6">
              ابدأ بإضافة أول مندوب في نظامك
            </p>
            <Button onClick={() => setIsAddModalOpen(true)}>
              <UserPlus className="w-4 h-4" />
              إضافة أول مندوب
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((agent) => (
              <div
                key={agent._id}
                className="border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-primary-200 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xl font-bold">
                    {agent.name?.charAt(0) || 'A'}
                  </div>
                  {agent.isActive ? (
                    <Badge variant="success">نشط</Badge>
                  ) : (
                    <Badge variant="danger">معطل</Badge>
                  )}
                </div>

                <h4 className="font-bold text-gray-800 text-lg mb-1">
                  {agent.name}
                </h4>
                <p className="text-xs text-gray-400 mb-4">مندوب</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{agent.email}</span>
                  </div>
                  {agent.phone && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span>{agent.phone}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setEditingAgent(agent)}
                  >
                    <Edit2 className="w-4 h-4" />
                    تعديل
                  </Button>
                  <Button
                    variant={agent.isActive ? 'danger' : 'success'}
                    size="sm"
                    className="flex-1"
                    onClick={() => handleToggleStatus(agent)}
                  >
                    {agent.isActive ? (
                      <>
                        <UserX className="w-4 h-4" />
                        تعطيل
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-4 h-4" />
                        تفعيل
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modals */}
      <AddAgentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={loadAgents}
      />

      <EditAgentModal
        isOpen={!!editingAgent}
        onClose={() => setEditingAgent(null)}
        onSuccess={loadAgents}
        agent={editingAgent}
      />
    </div>
  );
};