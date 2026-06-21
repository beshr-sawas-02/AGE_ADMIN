import { cn } from '../../utils/helpers';

export const Table = ({ children, className }) => (
  <div className="overflow-x-auto rounded-lg border border-gray-200">
    <table className={cn('w-full text-sm text-right', className)}>
      {children}
    </table>
  </div>
);

export const THead = ({ children }) => (
  <thead className="bg-gray-50 border-b border-gray-200">{children}</thead>
);

export const TBody = ({ children }) => (
  <tbody className="divide-y divide-gray-100">{children}</tbody>
);

export const TR = ({ children, className, ...props }) => (
  <tr
    className={cn(
      'hover:bg-gray-50 transition-colors',
      className
    )}
    {...props}
  >
    {children}
  </tr>
);

export const TH = ({ children, className }) => (
  <th
    className={cn(
      'px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide',
      className
    )}
  >
    {children}
  </th>
);

export const TD = ({ children, className }) => (
  <td className={cn('px-4 py-3 text-gray-800', className)}>{children}</td>
);