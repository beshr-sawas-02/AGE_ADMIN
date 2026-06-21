import { Eye, EyeOff } from 'lucide-react';

export const ExhibitionStatusBadge = ({ isActive = true }) => {
  if (isActive) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border bg-green-100 text-green-700 border-green-200">
        <Eye className="w-3 h-3" />
        نشط
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border bg-red-50 text-red-600 border-red-200">
      <EyeOff className="w-3 h-3" />
      مخفي
    </span>
  );
};