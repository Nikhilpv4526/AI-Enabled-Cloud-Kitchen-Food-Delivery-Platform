import { CheckCircle2, Clock, ChefHat, Truck, Package } from 'lucide-react';
import { motion } from 'framer-motion';

interface OrderTimelineProps {
  currentStatus: 'pending' | 'preparing' | 'ready' | 'out-for-delivery' | 'delivered' | 'cancelled';
}

export function OrderTimeline({ currentStatus }: OrderTimelineProps) {
  const statusSteps = [
    { key: 'pending', label: 'Order Placed', icon: Package },
    { key: 'preparing', label: 'Preparing', icon: ChefHat },
    { key: 'ready', label: 'Ready', icon: CheckCircle2 },
    { key: 'out-for-delivery', label: 'Out for Delivery', icon: Truck },
    { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
  ];

  const currentStepIndex = statusSteps.findIndex((step) => step.key === currentStatus);

  return (
    <div className="relative">
      {statusSteps.map((step, index) => {
        const Icon = step.icon;
        const isActive = index <= currentStepIndex;
        const isCurrent = index === currentStepIndex;

        return (
          <motion.div
            key={step.key}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1, duration: 0.3 }}
            className="relative flex gap-4 pb-8 last:pb-0"
          >
            {index < statusSteps.length - 1 && (
              <div className="absolute left-6 top-12 w-0.5 h-full -ml-px overflow-hidden">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: isActive ? '100%' : 0 }}
                  transition={{ delay: index * 0.1 + 0.5, duration: 0.5 }}
                  className="w-full bg-orange-500"
                />
                <div className={`absolute inset-0 ${!isActive ? 'bg-gray-200' : ''}`} />
              </div>
            )}

            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: index * 0.1 + 0.2, type: "spring", stiffness: 200 }}
              whileHover={{ scale: 1.1 }}
              className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-colors duration-300 ${
                isActive
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/50'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              <Icon className="w-6 h-6" />
            </motion.div>

            <div className="flex-1 pt-2">
              <motion.h3
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 + 0.3 }}
                className={isCurrent ? 'text-gray-900' : 'text-gray-600'}
              >
                {step.label}
              </motion.h3>
              {isCurrent && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 + 0.4 }}
                  className="flex items-center gap-2 text-orange-500 mt-1"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  >
                    <Clock className="w-4 h-4" />
                  </motion.div>
                  <span className="text-sm">In progress...</span>
                </motion.div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
