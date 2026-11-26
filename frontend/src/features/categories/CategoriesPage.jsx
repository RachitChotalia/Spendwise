import { useCategories } from '@/hooks/useCategories';
import * as Icons from 'lucide-react';
import AddCategoryDialog from './AddCategoryDialog';

export default function CategoriesPage() {
  const { data, isLoading } = useCategories();

  const IconComponent = ({ name, color }) => {
    let Icon = Icons[name.charAt(0).toUpperCase() + name.slice(1)] || Icons.Circle;
    if (name === 'utensils') Icon = Icons.Utensils;
    if (name === 'car') Icon = Icons.Car;
    if (name === 'home') Icon = Icons.Home;
    if (name === 'wallet') Icon = Icons.Wallet;
    if (name === 'laptop') Icon = Icons.Laptop;
    if (name === 'shopping-cart') Icon = Icons.ShoppingCart;
    if (name === 'briefcase') Icon = Icons.Briefcase;
    if (name === 'coffee') Icon = Icons.Coffee;
    if (name === 'heart') Icon = Icons.Heart;
    if (name === 'plane') Icon = Icons.Plane;
    if (name === 'graduation-cap') Icon = Icons.GraduationCap;
    if (name === 'gift') Icon = Icons.Gift;
    return <Icon className="h-5 w-5" style={{ color }} />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold text-[#000000]">Categories</h1>
          <p className="text-[15px] text-[rgba(0,0,0,0.7)]">
            Configure and manage your financial taxonomy.
          </p>
        </div>
        <AddCategoryDialog />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {isLoading ? (
          [1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="halo-card p-5 h-24 flex items-center gap-4 animate-pulse">
              <div className="h-10 w-10 bg-[#E5E5E5] rounded-[6px]" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-3/4 bg-[#E5E5E5] rounded" />
                <div className="h-3 w-1/2 bg-[#E5E5E5] rounded" />
              </div>
            </div>
          ))
        ) : (
          data?.map((cat) => (
            <div key={cat.id} className="halo-card hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between overflow-hidden">
              <div className="p-5 flex items-center gap-4">
                <div 
                  className="p-2.5 rounded-[8px] flex items-center justify-center transition-colors duration-200"
                  style={{ backgroundColor: `${cat.color}10` }}
                >
                  <IconComponent name={cat.icon} color={cat.color} />
                </div>
                <div>
                  <h3 className="font-semibold text-[15px] text-[#000000]">{cat.name}</h3>
                  <p className="text-[13px] font-medium text-[rgba(0,0,0,0.7)]">{cat.type === 'INCOME' ? 'Income' : 'Expense'}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
