import { formatDate } from '../../utils/helpers';
import { CURRENCY_SYMBOLS } from '../../utils/constants';

export const ContractPrintTemplate = ({ contract, id }) => {
  const symbol = CURRENCY_SYMBOLS[contract.currency];
  const totalPaid = contract.payments
    .filter((p) => p.paid)
    .reduce((sum, p) => sum + p.amount, 0);
  const remaining = contract.totalAmount - totalPaid;
  const percentage = (totalPaid / contract.totalAmount) * 100;

  return (
    <div
      id={id}
      style={{
        position: 'absolute',
        left: '-9999px',
        top: 0,
        width: '210mm',
        minHeight: '297mm',
        padding: '15mm',
        backgroundColor: '#ffffff',
        fontFamily: 'Cairo, sans-serif',
        direction: 'rtl',
        color: '#1e293b',
      }}
    >
      {/* Header */}
      <div
        style={{
          textAlign: 'center',
          paddingBottom: '20px',
          borderBottom: '3px solid #1e3a5f',
          marginBottom: '30px',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            width: '60px',
            height: '60px',
            backgroundColor: '#1e3a5f',
            borderRadius: '12px',
            color: '#fff',
            fontSize: '32px',
            fontWeight: 'bold',
            lineHeight: '60px',
            marginBottom: '10px',
          }}
        >
          B
        </div>
        <h1
          style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#1e3a5f',
            margin: '0 0 5px 0',
          }}
        >
          BuildEx
        </h1>
        <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>
          شركة تنظيم المعارض
        </p>
      </div>

      {/* عنوان المستند */}
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2
          style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#1e3a5f',
            margin: '0 0 5px 0',
            display: 'inline-block',
            padding: '8px 30px',
            backgroundColor: '#dbeafe',
            borderRadius: '8px',
          }}
        >
          عقد رسمي
        </h2>
        <p style={{ fontSize: '11px', color: '#64748b', marginTop: '8px' }}>
          رقم العقد: {contract._id}
        </p>
      </div>

      {/* معلومات أساسية */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '25px',
          padding: '15px',
          backgroundColor: '#f8fafc',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
        }}
      >
        <div>
          <p style={{ fontSize: '11px', color: '#64748b', margin: '0 0 4px 0' }}>
            تاريخ العقد
          </p>
          <p style={{ fontSize: '14px', fontWeight: 'bold', margin: 0 }}>
            {formatDate(contract.contractDate)}
          </p>
        </div>
        <div style={{ textAlign: 'left' }}>
          <p style={{ fontSize: '11px', color: '#64748b', margin: '0 0 4px 0' }}>
            المندوب المسؤول
          </p>
          <p style={{ fontSize: '14px', fontWeight: 'bold', margin: 0 }}>
            {contract.agentName}
          </p>
        </div>
      </div>

      {/* بيانات الشركة */}
      <Section title="📋 بيانات الشركة">
        <Row label="اسم الشركة" value={contract.companyName} bold />
        <Row label="صاحب الشركة" value={contract.ownerName} />
        <Row label="رقم الهاتف" value={contract.ownerPhone} />
        {contract.email && <Row label="البريد الإلكتروني" value={contract.email} />}
        <Row label="الرقم التجاري" value={contract.commercialNumber} />
        <Row label="السجل التجاري" value={contract.commercialRegister} />
        <Row label="نوع النشاط" value={contract.businessType} />
        {contract.exhibition && (
          <Row
            label="المعرض"
            value={
              typeof contract.exhibition === 'string'
                ? contract.exhibition
                : contract.exhibition.name
            }
            bold
          />
        )}
      </Section>

      {/* البيانات المالية */}
      <Section title="💰 البيانات المالية">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '10px',
            marginTop: '10px',
          }}
        >
          <FinancialBox
            label="المبلغ الإجمالي"
            value={`${contract.totalAmount.toLocaleString()} ${symbol}`}
            color="#1e3a5f"
            bg="#dbeafe"
          />
          <FinancialBox
            label="المدفوع"
            value={`${totalPaid.toLocaleString()} ${symbol}`}
            color="#15803d"
            bg="#dcfce7"
          />
          <FinancialBox
            label="المتبقي"
            value={`${remaining.toLocaleString()} ${symbol}`}
            color="#b91c1c"
            bg="#fee2e2"
          />
        </div>

        <div
          style={{
            marginTop: '15px',
            padding: '12px',
            backgroundColor: '#f8fafc',
            borderRadius: '6px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '12px',
              marginBottom: '6px',
            }}
          >
            <span style={{ color: '#64748b' }}>نسبة التحصيل</span>
            <span style={{ fontWeight: 'bold' }}>{Math.round(percentage)}%</span>
          </div>
          <div
            style={{
              width: '100%',
              height: '8px',
              backgroundColor: '#e2e8f0',
              borderRadius: '4px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.min(percentage, 100)}%`,
                height: '100%',
                backgroundColor:
                  percentage >= 100 ? '#22c55e' : percentage > 0 ? '#eab308' : '#ef4444',
              }}
            />
          </div>
        </div>
      </Section>

      {/* جدول الدفعات */}
      <Section title={`💵 جدول الدفعات (${contract.payments.length})`}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            marginTop: '10px',
            fontSize: '12px',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: '#1e3a5f', color: '#fff' }}>
              <th style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 'bold' }}>#</th>
              <th style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 'bold' }}>المبلغ</th>
              <th style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 'bold' }}>الحالة</th>
              <th style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 'bold' }}>تاريخ الدفع</th>
              <th style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 'bold' }}>ملاحظة</th>
            </tr>
          </thead>
          <tbody>
            {contract.payments.map((payment, index) => (
              <tr
                key={index}
                style={{
                  backgroundColor: index % 2 === 0 ? '#f8fafc' : '#ffffff',
                  borderBottom: '1px solid #e2e8f0',
                }}
              >
                <td style={{ padding: '10px 8px', fontWeight: 'bold' }}>{index + 1}</td>
                <td style={{ padding: '10px 8px', fontWeight: 'bold' }}>
                  {payment.amount.toLocaleString()} {symbol}
                </td>
                <td style={{ padding: '10px 8px' }}>
                  {payment.paid ? (
                    <span
                      style={{
                        backgroundColor: '#dcfce7',
                        color: '#15803d',
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: 'bold',
                      }}
                    >
                      ✓ مدفوع
                    </span>
                  ) : (
                    <span
                      style={{
                        backgroundColor: '#fee2e2',
                        color: '#b91c1c',
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: 'bold',
                      }}
                    >
                      ✗ غير مدفوع
                    </span>
                  )}
                </td>
                <td style={{ padding: '10px 8px', color: '#64748b' }}>
                  {payment.paid && payment.paidAt ? formatDate(payment.paidAt) : '—'}
                </td>
                <td style={{ padding: '10px 8px', color: '#64748b', fontSize: '11px' }}>
                  {payment.note || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      {/* الملاحظات */}
      {contract.notes && (
        <Section title="📝 ملاحظات">
          <div
            style={{
              padding: '12px',
              backgroundColor: '#fef9c3',
              borderRight: '4px solid #eab308',
              borderRadius: '4px',
              fontSize: '12px',
              lineHeight: '1.6',
              whiteSpace: 'pre-wrap',
            }}
          >
            {contract.notes}
          </div>
        </Section>
      )}

      {/* التواقيع */}
      <div
        style={{
          marginTop: '50px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '40px',
        }}
      >
        <SignatureBox label="توقيع صاحب الشركة" name={contract.ownerName} />
        <SignatureBox label="توقيع المندوب" name={contract.agentName} />
      </div>

      {/* Footer */}
      <div
        style={{
          marginTop: '40px',
          paddingTop: '15px',
          borderTop: '2px solid #e2e8f0',
          textAlign: 'center',
          fontSize: '10px',
          color: '#94a3b8',
        }}
      >
        <p style={{ margin: '0 0 4px 0' }}>
          تم إصدار هذا العقد بواسطة نظام BuildEx لإدارة المعارض
        </p>
        <p style={{ margin: 0 }}>
          تاريخ الطباعة: {new Date().toLocaleDateString('ar-SA')} •{' '}
          {new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  );
};

const Section = ({ title, children }) => (
  <div style={{ marginBottom: '20px' }}>
    <h3
      style={{
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#1e3a5f',
        margin: '0 0 10px 0',
        paddingBottom: '6px',
        borderBottom: '2px solid #1e3a5f',
      }}
    >
      {title}
    </h3>
    {children}
  </div>
);

const Row = ({ label, value, bold }) => (
  <div
    style={{
      display: 'flex',
      padding: '6px 0',
      borderBottom: '1px solid #f1f5f9',
      fontSize: '12px',
    }}
  >
    <span style={{ color: '#64748b', width: '160px', flexShrink: 0 }}>{label}:</span>
    <span style={{ color: '#1e293b', fontWeight: bold ? 'bold' : 'normal' }}>{value}</span>
  </div>
);

const FinancialBox = ({ label, value, color, bg }) => (
  <div
    style={{
      padding: '12px',
      backgroundColor: bg,
      borderRadius: '6px',
      textAlign: 'center',
    }}
  >
    <p style={{ fontSize: '11px', color: '#64748b', margin: '0 0 4px 0' }}>{label}</p>
    <p style={{ fontSize: '16px', fontWeight: 'bold', color: color, margin: 0 }}>
      {value}
    </p>
  </div>
);

const SignatureBox = ({ label, name }) => (
  <div style={{ textAlign: 'center' }}>
    <div
      style={{
        height: '60px',
        borderBottom: '2px solid #1e293b',
        marginBottom: '8px',
      }}
    />
    <p style={{ fontSize: '12px', fontWeight: 'bold', margin: '0 0 2px 0' }}>{label}</p>
    <p style={{ fontSize: '11px', color: '#64748b', margin: 0 }}>{name}</p>
  </div>
);