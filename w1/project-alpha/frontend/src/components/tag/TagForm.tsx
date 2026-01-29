import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import type { Tag } from '@/types/ticket';

const tagFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50, 'Name must be 50 characters or less'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format. Use #RRGGBB format'),
});

export type TagFormValues = z.infer<typeof tagFormSchema>;

const PRESET_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#8B5CF6', // Violet
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#F97316', // Orange
];

interface TagFormProps {
  mode: 'create' | 'edit';
  initialData?: Tag;
  onSubmit: (data: TagFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function TagForm({ mode, initialData, onSubmit, onCancel, isSubmitting = false }: TagFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TagFormValues>({
    resolver: zodResolver(tagFormSchema),
    defaultValues: {
      name: initialData?.name || '',
      color: initialData?.color || '#3B82F6',
    },
  });

  const selectedColor = watch('color');

  const handleColorSelect = (color: string) => {
    setValue('color', color, { shouldValidate: true });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">
          Tag Name <span className="text-red-500">*</span>
        </Label>
        <Input
          id="name"
          {...register('name')}
          placeholder="Enter tag name"
          disabled={isSubmitting}
        />
        {errors.name && (
          <p className="text-sm text-red-500">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="color">
          Color <span className="text-red-500">*</span>
        </Label>
        <div className="flex items-center gap-3">
          <Input
            id="color"
            type="color"
            {...register('color')}
            className="w-20 h-10 cursor-pointer"
            disabled={isSubmitting}
          />
          <div className="flex items-center gap-2 px-3 py-2 border rounded-md flex-1">
            <div
              className="w-6 h-6 rounded border"
              style={{ backgroundColor: selectedColor }}
            />
            <span className="text-sm font-mono">{selectedColor}</span>
          </div>
        </div>
        {errors.color && (
          <p className="text-sm text-red-500">{errors.color.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Quick Color Presets</Label>
        <div className="grid grid-cols-8 gap-2">
          {PRESET_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => handleColorSelect(color)}
              className={`w-10 h-10 rounded-md border-2 transition-all hover:scale-110 ${
                selectedColor === color ? 'border-gray-900 ring-2 ring-gray-900 ring-offset-2' : 'border-gray-300'
              }`}
              style={{ backgroundColor: color }}
              title={color}
              disabled={isSubmitting}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Tag' : 'Update Tag'}
        </Button>
      </div>
    </form>
  );
}
