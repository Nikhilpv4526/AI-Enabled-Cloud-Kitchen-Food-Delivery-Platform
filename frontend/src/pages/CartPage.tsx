import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { userAPI } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { PromoCodeInput } from '../components/promo/PromoCodeInput';

export function CartPage() {
  const { cart, removeFromCart, updateQuantity, createOrder, currentUser } = useApp();
  const navigate = useNavigate();
  const [showCheckout, setShowCheckout] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    name: currentUser?.name || '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const [discount, setDiscount] = useState(0);
  const [promoCode, setPromoCode] = useState('');

  const total = cart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setShowCheckout(true);
  };

  const handlePlaceOrder = async () => {
    // Check if user is logged in
    if (!currentUser) {
      toast.error('Please login to place an order');
      navigate('/login');
      return;
    }

    if (!customerInfo.name || !customerInfo.phone || !customerInfo.street || !customerInfo.city) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    // Get kitchenId from first item (all items should be from same kitchen)
    const kitchenId = cart[0].dish.kitchenId;

    // Verify all items are from same kitchen
    const allFromSameKitchen = cart.every(item => item.dish.kitchenId === kitchenId);
    if (!allFromSameKitchen) {
      toast.error('All items must be from the same kitchen');
      return;
    }

    setIsPlacingOrder(true);

    try {
      // Check if auth token exists
      const token = localStorage.getItem('token');
      console.log('Auth token exists:', !!token);
      if (!token) {
        toast.error('Please login to place an order');
        navigate('/login');
        return;
      }

      // Create order with inline address data
      const orderData = {
        kitchenId,
        addressId: 'temp', // Signal to backend to create address inline
        addressData: {
          street: customerInfo.street,
          city: customerInfo.city,
          state: customerInfo.state || 'Karnataka',
          zipCode: customerInfo.zipCode || '570008',
          country: 'India',
        },
        items: cart.map(item => ({
          dishId: item.dish.id,
          quantity: item.quantity,
        })),
        paymentMethod: 'cash' as const,
        specialInstructions: '',
      };

      console.log('Creating order with data:', orderData);

      // Create order (address will be created inline by backend)
      const order = await createOrder(orderData);

      toast.success('Order placed successfully!');
      navigate(`/order/${order.id}`);
    } catch (error: any) {
      console.error('Place order error:', error);
      console.error('Error details:', error.response || error.message);

      if (error.message.includes('Session expired') || error.message.includes('login')) {
        toast.error(error.message);
        navigate('/login');
      } else {
        toast.error(error.message || 'Failed to place order. Please try again.');
      }
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleRemoveItem = (dishId: string, dishName: string) => {
    removeFromCart(dishId);
    toast.success(`${dishName} removed from cart`);
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            >
              <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            </motion.div>
            <h2 className="text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Add some delicious dishes to get started</p>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                onClick={() => navigate('/')}
                className="bg-orange-500 hover:bg-orange-600"
              >
                Browse Menu
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-gray-900 mb-6"
        >
          Shopping Cart
        </motion.h1>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence mode="popLayout">
              {cart.map((item, index) => (
                <motion.div
                  key={item.dish.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.3 }}
                  layout
                  className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex gap-4">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden flex-shrink-0"
                    >
                      <ImageWithFallback
                        src={item.dish.image}
                        alt={item.dish.name}
                        className="w-full h-full object-cover"
                      />
                    </motion.div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0 pr-4">
                          <h3 className="text-gray-900 truncate">{item.dish.name}</h3>
                          <p className="text-gray-500 text-sm line-clamp-1">
                            {item.dish.description}
                          </p>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.1, rotate: 90 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleRemoveItem(item.dish.id, item.dish.name)}
                          className="text-gray-400 hover:text-red-500 flex-shrink-0 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </motion.button>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-orange-500">
                          ${item.dish.price.toFixed(2)}
                        </span>

                        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1">
                          <motion.button
                            whileHover={{ scale: 1.2 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => updateQuantity(item.dish.id, item.quantity - 1)}
                            className="text-orange-500 hover:text-orange-600"
                          >
                            <Minus className="w-4 h-4" />
                          </motion.button>
                          <motion.span
                            key={item.quantity}
                            initial={{ scale: 1.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-gray-900 w-6 text-center"
                          >
                            {item.quantity}
                          </motion.span>
                          <motion.button
                            whileHover={{ scale: 1.2 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => updateQuantity(item.dish.id, item.quantity + 1)}
                            className="text-orange-500 hover:text-orange-600"
                          >
                            <Plus className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl p-6 shadow-lg sticky top-24"
            >
              <AnimatePresence mode="wait">
                {!showCheckout ? (
                  <motion.div
                    key="summary"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <h2 className="text-gray-900 mb-4">Order Summary</h2>

                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between text-gray-600">
                        <span>Subtotal</span>
                        <span>${total.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Delivery Fee</span>
                        <span>$2.99</span>
                      </div>
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        className="border-t pt-3 flex justify-between"
                      >
                        <span className="text-gray-900">Total</span>
                        <span className="text-orange-500">${(total + 2.99).toFixed(2)}</span>
                      </motion.div>
                    </div>

                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <Button
                        onClick={handleCheckout}
                        className="w-full bg-orange-500 hover:bg-orange-600"
                      >
                        Proceed to Checkout
                      </Button>
                    </motion.div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="checkout"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <h2 className="text-gray-900 mb-4">Delivery Details</h2>

                    <div className="space-y-4 mb-6">
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                      >
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          value={customerInfo.name}
                          onChange={(e) =>
                            setCustomerInfo({ ...customerInfo, name: e.target.value })
                          }
                          placeholder="John Doe"
                        />
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={customerInfo.phone}
                          onChange={(e) =>
                            setCustomerInfo({ ...customerInfo, phone: e.target.value })
                          }
                          placeholder="+1 (555) 000-0000"
                        />
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                        <Label htmlFor="street">Street Address</Label>
                        <Input
                          id="street"
                          value={customerInfo.street}
                          onChange={(e) =>
                            setCustomerInfo({ ...customerInfo, street: e.target.value })
                          }
                          placeholder="123 Main St"
                        />
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                      >
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          value={customerInfo.city}
                          onChange={(e) =>
                            setCustomerInfo({ ...customerInfo, city: e.target.value })
                          }
                          placeholder="New York"
                        />
                      </motion.div>

                      <div className="grid grid-cols-2 gap-4">
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.5 }}
                        >
                          <Label htmlFor="state">State</Label>
                          <Input
                            id="state"
                            value={customerInfo.state}
                            onChange={(e) =>
                              setCustomerInfo({ ...customerInfo, state: e.target.value })
                            }
                            placeholder="NY"
                          />
                        </motion.div>

                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.5 }}
                        >
                          <Label htmlFor="zipCode">ZIP Code</Label>
                          <Input
                            id="zipCode"
                            value={customerInfo.zipCode}
                            onChange={(e) =>
                              setCustomerInfo({ ...customerInfo, zipCode: e.target.value })
                            }
                            placeholder="10001"
                          />
                        </motion.div>
                      </div>

                      {/* Promo Code Section */}
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="pt-4"
                      >
                        <PromoCodeInput
                          orderTotal={total}
                          onPromoApplied={(discountAmount: number, code: string) => {
                            setDiscount(discountAmount);
                            setPromoCode(code);
                          }}
                          onPromoRemoved={() => {
                            setDiscount(0);
                            setPromoCode('');
                          }}
                        />
                      </motion.div>

                      <div className="pt-3 border-t">
                        <div className="flex justify-between mb-2 text-gray-600">
                          <span>Subtotal</span>
                          <span>${total.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between mb-2 text-gray-600">
                          <span>Delivery Fee</span>
                          <span>$2.99</span>
                        </div>
                        {discount > 0 && (
                          <div className="flex justify-between mb-2 text-green-600">
                            <span>Promo Discount</span>
                            <span>-${discount.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between mb-2 pt-2 border-t">
                          <span className="text-gray-900 font-semibold">Total</span>
                          <span className="text-orange-500 font-semibold">
                            ${(total + 2.99 - discount).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button
                          onClick={handlePlaceOrder}
                          className="w-full bg-orange-500 hover:bg-orange-600"
                          disabled={isPlacingOrder}
                        >
                          {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
                        </Button>
                      </motion.div>
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button
                          onClick={() => setShowCheckout(false)}
                          variant="outline"
                          className="w-full"
                        >
                          Back
                        </Button>
                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}