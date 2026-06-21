import { Card, CardHeader, CardTitle } from '../ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../ui/Table';
import { Badge } from '../ui/Badge';

export const AgentsChart = ({ data = [] }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>👥 أداء المندوبين</CardTitle>
      </CardHeader>
      <Table>
        <THead>
          <TR>
            <TH>المندوب</TH>
            <TH>الإجمالي</TH>
            <TH>مهتم</TH>
            <TH>متابعة</TH>
            <TH>غير مهتم</TH>
            <TH>نسبة النجاح</TH>
          </TR>
        </THead>
        <TBody>
          {data.length === 0 ? (
            <TR>
              <TD className="text-center py-6 text-gray-400" colSpan={6}>
                لا توجد بيانات
              </TD>
            </TR>
          ) : (
            data.map((agent) => (
              <TR key={agent.agentId}>
                <TD className="font-medium">{agent.agentName}</TD>
                <TD>{agent.totalVisits}</TD>
                <TD>
                  <Badge variant="success">{agent.interested}</Badge>
                </TD>
                <TD>
                  <Badge variant="warning">{agent.followUp}</Badge>
                </TD>
                <TD>
                  <Badge variant="danger">{agent.notInterested}</Badge>
                </TD>
                <TD>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2 min-w-[80px]">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all"
                        style={{ width: `${agent.successRate}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold">{agent.successRate}%</span>
                  </div>
                </TD>
              </TR>
            ))
          )}
        </TBody>
      </Table>
    </Card>
  );
};