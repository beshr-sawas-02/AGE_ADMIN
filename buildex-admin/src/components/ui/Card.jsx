import { cn } from '../../utils/helpers';

export const Card = ({ children, className, ...props }) => {
  return (
    <div
      className={cn(
        'bg-white rounded-xl shadow-sm border border-gray-100 p-6',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className }) => (
  <div className={cn('mb-4 pb-4 border-b border-gray-100', className)}>
    {children}
  </div>
);

export const CardTitle = ({ children, className }) => (
  <h3 className={cn('text-lg font-bold text-gray-800', className)}>
    {children}
  </h3>
);

export const CardBody = ({ children, className }) => (
  <div className={cn('', className)}>{children}</div>
);