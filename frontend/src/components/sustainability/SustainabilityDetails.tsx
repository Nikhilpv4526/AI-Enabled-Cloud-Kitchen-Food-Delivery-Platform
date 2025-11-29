import { Leaf, Package, Truck, Recycle } from 'lucide-react';
import { motion } from 'framer-motion';

interface SustainabilityDetailsProps {
    packaging: 'biodegradable' | 'recyclable' | 'plastic-free' | 'standard';
    carbonFootprint: number; // in kg CO2
    localSourcing: boolean;
    wasteReduction: boolean;
}

export function SustainabilityDetails({
    packaging,
    carbonFootprint,
    localSourcing,
    wasteReduction
}: SustainabilityDetailsProps) {
    const packagingInfo = {
        'biodegradable': { label: 'Biodegradable Packaging', color: 'text-green-600', score: 30 },
        'recyclable': { label: 'Recyclable Packaging', color: 'text-green-500', score: 25 },
        'plastic-free': { label: 'Plastic-Free', color: 'text-green-600', score: 30 },
        'standard': { label: 'Standard Packaging', color: 'text-gray-600', score: 10 }
    };

    const totalScore =
        packagingInfo[packaging].score +
        (carbonFootprint < 1 ? 30 : carbonFootprint < 2 ? 20 : 10) +
        (localSourcing ? 20 : 0) +
        (wasteReduction ? 20 : 0);

    return (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200">
            <div className="flex items-center gap-2 mb-4">
                <Leaf className="w-6 h-6 text-green-600" />
                <h3 className="text-lg font-semibold text-gray-900">Sustainability Score: {totalScore}/100</h3>
            </div>

            <div className="space-y-3">
                <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="flex items-center gap-3"
                >
                    <Package className={`w-5 h-5 ${packagingInfo[packaging].color}`} />
                    <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{packagingInfo[packaging].label}</p>
                        <p className="text-xs text-gray-600">+{packagingInfo[packaging].score} points</p>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="flex items-center gap-3"
                >
                    <Truck className="w-5 h-5 text-blue-600" />
                    <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Carbon Footprint: {carbonFootprint.toFixed(2)} kg CO₂</p>
                        <p className="text-xs text-gray-600">
                            {carbonFootprint < 1 ? 'Excellent (+30)' : carbonFootprint < 2 ? 'Good (+20)' : 'Fair (+10)'}
                        </p>
                    </div>
                </motion.div>

                {localSourcing && (
                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="flex items-center gap-3"
                    >
                        <Leaf className="w-5 h-5 text-green-600" />
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">Local Sourcing</p>
                            <p className="text-xs text-gray-600">Ingredients from local farms (+20)</p>
                        </div>
                    </motion.div>
                )}

                {wasteReduction && (
                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="flex items-center gap-3"
                    >
                        <Recycle className="w-5 h-5 text-green-600" />
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">Waste Reduction</p>
                            <p className="text-xs text-gray-600">Composting & portion control (+20)</p>
                        </div>
                    </motion.div>
                )}
            </div>

            <div className="mt-4 pt-4 border-t border-green-200">
                <p className="text-xs text-gray-600">
                    🌍 By choosing this dish, you're supporting sustainable practices and reducing environmental impact.
                </p>
            </div>
        </div>
    );
}
