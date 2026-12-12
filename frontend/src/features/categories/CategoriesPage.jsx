import { useState } from 'react';
import { useCategories, useDeleteCategory } from '@/hooks/useCategories';
import * as Icons from 'lucide-react';
import AddCategoryDialog from './AddCategoryDialog';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const ICON_MAP = {
  utensils: Icons.Utensils,
  car: Icons.Car,
  'shopping-bag': Icons.ShoppingBag,
  'shopping-cart': Icons.ShoppingCart,
  film: Icons.Film,
  zap: Icons.Zap,
  heart: Icons.Heart,
  book: Icons.Book,
  home: Icons.Home,
  briefcase: Icons.Briefcase,
  'trending-up': Icons.TrendingUp,
  gift: Icons.Gift,
  'map-pin': Icons.MapPin,
  shield: Icons.Shield,
  smile: Icons.Smile,
  'more-horizontal': Icons.MoreHorizontal,
  wallet: Icons.Wallet,
  laptop: Icons.Laptop,
  coffee: Icons.Coffee,
  plane: Icons.Plane,
  'graduation-cap': Icons.GraduationCap,
};

export default function CategoriesPage() {
  const { data, isLoading } = useCategories();
  const deleteCategory = useDeleteCategory();
  const [deleteTarget, setDeleteTarget] = useState(null);

  const IconComponent = ({ name, color }) => {
    const Icon = ICON_MAP[name] || Icons.Tag;
    return <Icon className="h-5 w-5" style={{ color: color || '#000000' }} />;
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategory.mutateAsync(deleteTarget.id);
      toast.success(`Removed "${deleteTarget.name}"`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove category');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold text-[#000000]">Categories</h1>
          <p className="text-[15px] text-[rgba(0,0,0,0.7)]">
            Configure, add, and remove your financial categories.
          </p>
        </div>
        <AddCategoryDialog />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {isLoading ? (
          [1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="halo-card p-5 h-24 flex items-center gap-4 animate-pulse">
              <div className="h-10 w-10 bg-[#E5E5E5] rounded-[8px]" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-3/4 bg-[#E5E5E5] rounded" />
                <div className="h-3 w-1/2 bg-[#E5E5E5] rounded" />
              </div>
            </div>
          ))
        ) : (
          data?.map((cat) => (
            <div
              key={cat.id}
              className="halo-card group flex items-center justify-between p-5"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className="p-2.5 rounded-[10px] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${cat.color || '#000000'}15` }}
                >
                  <IconComponent name={cat.icon} color={cat.color} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-[15px] text-[#000000] truncate">{cat.name}</h3>
                  <p className="text-[12px] font-medium text-[rgba(0,0,0,0.6)]">Active category</p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                title={`Remove ${cat.name}`}
                onClick={() => setDeleteTarget(cat)}
                className="h-8 w-8 rounded-full text-black/40 hover:text-[#df1b41] hover:bg-[#df1b41]/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))
        )}
      </div>

      <Dialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-[420px] bg-white border border-[#E5E5E5] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-black text-xl font-semibold">Remove Category?</DialogTitle>
            <DialogDescription className="text-black/70">
              Are you sure you want to remove <span className="font-semibold text-black">{deleteTarget?.name}</span>?
              Any associated monthly budget will be removed, while past immutable transactions keep
              their historical label.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-3">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              className="rounded-full h-10 border-[#E5E5E5] text-black hover:bg-[#F5F5F5]"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmDelete}
              disabled={deleteCategory.isPending}
              className="rounded-full h-10 px-6 bg-[#df1b41] hover:bg-[#c81639] text-white font-medium"
            >
              {deleteCategory.isPending ? 'Removing...' : 'Remove Category'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
