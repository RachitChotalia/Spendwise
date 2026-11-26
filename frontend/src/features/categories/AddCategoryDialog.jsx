import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

const ICONS = [
  { value: 'shopping-cart', label: 'Shopping Cart' },
  { value: 'utensils', label: 'Utensils (Food)' },
  { value: 'car', label: 'Car (Transport)' },
  { value: 'home', label: 'Home' },
  { value: 'wallet', label: 'Wallet' },
  { value: 'laptop', label: 'Laptop (Tech)' },
  { value: 'briefcase', label: 'Briefcase (Work)' },
  { value: 'coffee', label: 'Coffee' },
  { value: 'heart', label: 'Heart (Health)' },
  { value: 'plane', label: 'Plane (Travel)' },
  { value: 'graduation-cap', label: 'Education' },
  { value: 'gift', label: 'Gift' }
];

const COLORS = [
  { value: '#000000', label: 'Stripe Blurple' },
  { value: '#00d97e', label: 'Success Green' },
  { value: '#df1b41', label: 'Danger Red' },
  { value: '#f6a4ec', label: 'Pink' },
  { value: '#1cc6ff', label: 'Light Blue' },
  { value: '#f5a623', label: 'Orange' },
  { value: '#8b5cf6', label: 'Purple' }
];

export default function AddCategoryDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      icon: 'shopping-cart',
      color: '#000000'
    }
  });

  const selectedIcon = watch('icon');
  const selectedColor = watch('color');

  const createCategory = useMutation({
    mutationFn: async (data) => {
      const res = await api.post('/categories', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category created successfully');
      setOpen(false);
      reset();
    },
    onError: (error) => {
      toast.error('Failed to create category: ' + (error.response?.data?.message || error.message));
    }
  });

  const onSubmit = (data) => {
    createCategory.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="halo-button flex items-center px-4 h-9 text-[14px]">
          <Plus className="mr-1.5 h-4 w-4" /> Add category
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-[#000000] text-xl">New Category</DialogTitle>
          <DialogDescription className="text-[rgba(0,0,0,0.7)]">
            Create a custom category to organize your transactions.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-[rgba(0,0,0,0.7)] text-xs font-semibold uppercase tracking-wider">Category Name</Label>
            <Input 
              id="name" 
              placeholder="e.g., Subscription" 
              className="h-10 text-[15px] border-[#E5E5E5] focus-visible:ring-[#000000] text-[#000000]"
              {...register('name', { required: 'Name is required' })}
            />
            {errors.name && <span className="text-[#df1b41] text-xs">{errors.name.message}</span>}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[rgba(0,0,0,0.7)] text-xs font-semibold uppercase tracking-wider">Icon</Label>
              <Select value={selectedIcon} onValueChange={(val) => setValue('icon', val)}>
                <SelectTrigger className="h-10 border-[#E5E5E5] focus:ring-[#000000] text-[#000000]">
                  <SelectValue placeholder="Select icon" />
                </SelectTrigger>
                <SelectContent>
                  {ICONS.map(icon => (
                    <SelectItem key={icon.value} value={icon.value}>{icon.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label className="text-[rgba(0,0,0,0.7)] text-xs font-semibold uppercase tracking-wider">Color</Label>
              <Select value={selectedColor} onValueChange={(val) => setValue('color', val)}>
                <SelectTrigger className="h-10 border-[#E5E5E5] focus:ring-[#000000] text-[#000000]">
                  <SelectValue placeholder="Select color">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: selectedColor }} />
                      <span>Color</span>
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {COLORS.map(color => (
                    <SelectItem key={color.value} value={color.value}>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color.value }} />
                        <span>{color.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-full h-10 border-[#E5E5E5] text-[#000000] hover:bg-[#F5F5F5]">
              Cancel
            </Button>
            <Button type="submit" disabled={createCategory.isPending} className="halo-button h-10">
              {createCategory.isPending ? 'Saving...' : 'Create Category'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
