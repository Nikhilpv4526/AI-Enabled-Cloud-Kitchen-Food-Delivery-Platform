import { useState, useEffect } from 'react';
import { X, Upload } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { motion, AnimatePresence } from 'framer-motion';
import { dishAPI } from '../../services/api';
import { toast } from 'sonner';

interface DishFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    dish?: any; // Existing dish for edit mode
    kitchenId: string;
}

export function DishFormModal({ isOpen, onClose, onSuccess, dish, kitchenId }: DishFormModalProps) {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        preparationTime: '',
        image: '',
        isAvailable: true,
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const isEditMode = !!dish;

    useEffect(() => {
        if (dish) {
            setFormData({
                name: dish.name || '',
                description: dish.description || '',
                price: dish.price?.toString() || '',
                category: dish.category || '',
                preparationTime: dish.preparationTime?.toString() || '',
                image: dish.image || '',
                isAvailable: dish.isAvailable ?? true,
            });
        } else {
            // Reset form for add mode
            setFormData({
                name: '',
                description: '',
                price: '',
                category: '',
                preparationTime: '',
                image: '',
                isAvailable: true,
            });
        }
        setErrors({});
    }, [dish, isOpen]);

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Dish name is required';
        }

        if (!formData.description.trim()) {
            newErrors.description = 'Description is required';
        }

        if (!formData.price || parseFloat(formData.price) <= 0) {
            newErrors.price = 'Price must be greater than 0';
        }

        if (!formData.category.trim()) {
            newErrors.category = 'Category is required';
        }

        if (!formData.preparationTime || parseInt(formData.preparationTime) <= 0) {
            newErrors.preparationTime = 'Preparation time must be greater than 0';
        }

        if (!formData.image.trim()) {
            newErrors.image = 'Image URL is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('Please fix the form errors');
            return;
        }

        setLoading(true);

        try {
            const dishData = {
                ...formData,
                price: parseFloat(formData.price),
                preparationTime: parseInt(formData.preparationTime),
                kitchenId,
            };

            if (isEditMode) {
                await dishAPI.update(dish.id, dishData);
                toast.success('Dish updated successfully!');
            } else {
                await dishAPI.create(dishData);
                toast.success('Dish added successfully!');
            }

            onSuccess();
            onClose();
        } catch (error: any) {
            console.error('Error saving dish:', error);
            toast.error(error.message || 'Failed to save dish');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear error for this field
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                >
                    {/* Header */}
                    <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-900">
                            {isEditMode ? 'Edit Dish' : 'Add New Dish'}
                        </h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-6 space-y-6">
                        {/* Dish Name */}
                        <div>
                            <Label htmlFor="name">Dish Name *</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                                placeholder="e.g., Margherita Pizza"
                                className={errors.name ? 'border-red-500' : ''}
                            />
                            {errors.name && (
                                <p className="text-sm text-red-500 mt-1">{errors.name}</p>
                            )}
                        </div>

                        {/* Description */}
                        <div>
                            <Label htmlFor="description">Description *</Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => handleChange('description', e.target.value)}
                                placeholder="Describe your dish..."
                                rows={3}
                                className={errors.description ? 'border-red-500' : ''}
                            />
                            {errors.description && (
                                <p className="text-sm text-red-500 mt-1">{errors.description}</p>
                            )}
                        </div>

                        {/* Price and Prep Time */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="price">Price ($) *</Label>
                                <Input
                                    id="price"
                                    type="number"
                                    step="0.01"
                                    value={formData.price}
                                    onChange={(e) => handleChange('price', e.target.value)}
                                    placeholder="0.00"
                                    className={errors.price ? 'border-red-500' : ''}
                                />
                                {errors.price && (
                                    <p className="text-sm text-red-500 mt-1">{errors.price}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="preparationTime">Prep Time (min) *</Label>
                                <Input
                                    id="preparationTime"
                                    type="number"
                                    value={formData.preparationTime}
                                    onChange={(e) => handleChange('preparationTime', e.target.value)}
                                    placeholder="30"
                                    className={errors.preparationTime ? 'border-red-500' : ''}
                                />
                                {errors.preparationTime && (
                                    <p className="text-sm text-red-500 mt-1">{errors.preparationTime}</p>
                                )}
                            </div>
                        </div>

                        {/* Category */}
                        <div>
                            <Label htmlFor="category">Category *</Label>
                            <select
                                id="category"
                                value={formData.category}
                                onChange={(e) => handleChange('category', e.target.value)}
                                className={`w-full px-3 py-2 border rounded-lg ${errors.category ? 'border-red-500' : 'border-gray-300'
                                    }`}
                            >
                                <option value="">Select a category</option>
                                <option value="Appetizers">Appetizers</option>
                                <option value="Main Course">Main Course</option>
                                <option value="Desserts">Desserts</option>
                                <option value="Beverages">Beverages</option>
                                <option value="Salads">Salads</option>
                                <option value="Soups">Soups</option>
                                <option value="Sides">Sides</option>
                                <option value="Specials">Specials</option>
                            </select>
                            {errors.category && (
                                <p className="text-sm text-red-500 mt-1">{errors.category}</p>
                            )}
                        </div>

                        {/* Image URL */}
                        <div>
                            <Label htmlFor="image">Image URL *</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="image"
                                    value={formData.image}
                                    onChange={(e) => handleChange('image', e.target.value)}
                                    placeholder="https://example.com/dish-image.jpg"
                                    className={errors.image ? 'border-red-500' : ''}
                                />
                                <Button type="button" variant="outline" size="icon">
                                    <Upload className="w-4 h-4" />
                                </Button>
                            </div>
                            {errors.image && (
                                <p className="text-sm text-red-500 mt-1">{errors.image}</p>
                            )}
                            {formData.image && (
                                <div className="mt-2">
                                    <img
                                        src={formData.image}
                                        alt="Preview"
                                        className="w-full h-48 object-cover rounded-lg"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Invalid+Image+URL';
                                        }}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Availability */}
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="isAvailable"
                                checked={formData.isAvailable}
                                onChange={(e) => handleChange('isAvailable', e.target.checked)}
                                className="w-4 h-4 text-orange-500 rounded"
                            />
                            <Label htmlFor="isAvailable" className="cursor-pointer">
                                Available for orders
                            </Label>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                className="flex-1"
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="flex-1 bg-orange-500 hover:bg-orange-600"
                                disabled={loading}
                            >
                                {loading ? 'Saving...' : isEditMode ? 'Update Dish' : 'Add Dish'}
                            </Button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
