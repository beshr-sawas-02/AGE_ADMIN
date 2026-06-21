import { cn } from '../../utils/helpers';
import { VISIT_STATUS_LABELS, VISIT_STATUS_COLORS } from '../../utils/constants';

export const Badge = ({ children, variant = 'default', className }) => {
  const variants = {
    default: 'bg-gray-100 text-gray-700 border-gray-200',
    primary: 'bg-blue-100 text-blue-700 border-blue-200',
    success: 'bg-green-100 text-green-700 border-green-200',
    warning: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    danger: 'bg-red-100 text-red-700 border-red-200',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const label = VISIT_STATUS_LABELS[status] || status;
  const colorClass = VISIT_STATUS_COLORS[status] || 'bg-gray-100 text-gray-700';

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border',
        colorClass
      )}
    >
      {label}
    </span>
  );
};