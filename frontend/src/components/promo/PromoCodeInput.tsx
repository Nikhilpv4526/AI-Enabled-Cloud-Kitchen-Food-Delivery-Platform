import { useState } from 'react';
import { Tag, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { promoCodeAPI } from '../../services/api';
import { toast } from 'sonner';

interface PromoCodeInputProps {
    orderTotal: number;
    onPromoApplied: (discount: number, code: string) => void;
    onPromoRemoved: () => void;
}

export function PromoCodeInput({ orderTotal, onPromoApplied, onPromoRemoved }: PromoCodeInputProps) {
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [appliedPromo, setAppliedPromo] = useState<any>(null);

    const handleApply = async () => {
        if (!code.trim()) {
            toast.error('Please enter a promo code');
            return;
        }

        try {
            setLoading(true);
            const response: any = await promoCodeAPI.validate(code.toUpperCase(), orderTotal);

            if (response.valid) {
                setAppliedPromo(response);
                onPromoApplied(response.discount, response.code);
                toast.success(`Promo code applied! You saved $${response.discount.toFixed(2)}`);
            }
        } catch (error: any) {
            console.error('Apply promo error:', error);
            toast.error(error.message || 'Invalid promo code');
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = () => {
        setAppliedPromo(null);
        setCode('');
        onPromoRemoved();
        toast.success('Promo code removed');
    };

    if (appliedPromo) {
        return (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Tag className="w-5 h-5 text-green-600" />
                        <div>
                            <p className="font-semibold text-green-900">{appliedPromo.code}</p>
                            <p className="text-sm text-green-700">{appliedPromo.description}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-green-900 font-bold">
                            -${appliedPromo.discount.toFixed(2)}
                        </span>
                        <button
                            onClick={handleRemove}
                            className="text-green-600 hover:text-green-800 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
                <Tag className="w-5 h-5 text-gray-600" />
                <span className="font-medium text-gray-900">Have a promo code?</span>
            </div>
            <div className="flex gap-2">
                <Input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="Enter code"
                    className="flex-1"
                    onKeyPress={(e) => e.key === 'Enter' && handleApply()}
                />
                <Button
                    onClick={handleApply}
                    disabled={loading || !code.trim()}
                    variant="outline"
                >
                    {loading ? 'Applying...' : 'Apply'}
                </Button>
            </div>
        </div>
    );
}
