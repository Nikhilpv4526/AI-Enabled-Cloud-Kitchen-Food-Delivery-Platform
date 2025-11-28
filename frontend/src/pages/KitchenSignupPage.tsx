import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ChefHat, Store, MapPin, Phone, Mail, Lock, User, DollarSign, Clock, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export function KitchenSignupPage() {
  const navigate = useNavigate();
  const { signup } = useApp();
  const [step, setStep] = useState(1);
  
  // Personal Info
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Kitchen Info
  const [kitchenName, setKitchenName] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  
  // Business Info
  const [minimumOrder, setMinimumOrder] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  const [businessLicense, setBusinessLicense] = useState('');
  const [fssaiNumber, setFssaiNumber] = useState('');

  const cuisineOptions = [
    'Italian', 'Indian', 'Chinese', 'Japanese', 'Thai', 'Mexican', 
    'American', 'Mediterranean', 'Korean', 'Vietnamese', 'French', 'Other'
  ];

  const handleNext = () => {
    if (step === 1) {
      if (!ownerName || !email || !phone || !password || !confirmPassword) {
        toast.error('Please fill in all fields');
        return;
      }
      if (password !== confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!kitchenName || !cuisine || !description || !address || !city || !state || !zipCode) {
        toast.error('Please fill in all kitchen details');
        return;
      }
      setStep(3);
    }
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!minimumOrder || !deliveryTime || !businessLicense) {
      toast.error('Please fill in all business details');
      return;
    }
    
    // Register kitchen partner
    signup(ownerName, email, password);
    toast.success('Kitchen registration submitted! We will review and get back to you soon.');
    setTimeout(() => {
      navigate('/login');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl"
      >
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
          {/* Header */}
          <div className="flex flex-col items-center mb-8">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mb-4"
            >
              <Store className="w-10 h-10 text-white" />
            </motion.div>
            <h1 className="text-gray-900 text-center">Register Your Cloud Kitchen</h1>
            <p className="text-gray-600 text-center mt-2">Join our platform and start earning today!</p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center flex-1">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  step >= s ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-500'
                } transition-all`}>
                  {s}
                </div>
                {s < 3 && (
                  <div className={`flex-1 h-1 mx-2 ${
                    step > s ? 'bg-orange-500' : 'bg-gray-200'
                  } transition-all`} />
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {/* Step 1: Personal Information */}
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <h2 className="text-gray-900 mb-4">Personal Information</h2>
                
                <div>
                  <Label htmlFor="ownerName">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="ownerName"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      className="pl-10"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="pl-10"
                      placeholder="+1 (555) 000-0000"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pl-10"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Kitchen Information */}
            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <h2 className="text-gray-900 mb-4">Kitchen Details</h2>
                
                <div>
                  <Label htmlFor="kitchenName">Kitchen Name</Label>
                  <div className="relative">
                    <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="kitchenName"
                      value={kitchenName}
                      onChange={(e) => setKitchenName(e.target.value)}
                      className="pl-10"
                      placeholder="Your Kitchen Name"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="cuisine">Cuisine Type</Label>
                  <Select value={cuisine} onValueChange={setCuisine} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select cuisine type" />
                    </SelectTrigger>
                    <SelectContent>
                      {cuisineOptions.map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Kitchen Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tell customers about your kitchen and specialties..."
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="address">Street Address</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="pl-10"
                      placeholder="123 Main Street"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="State"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="zipCode">ZIP Code</Label>
                  <Input
                    id="zipCode"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="12345"
                    required
                  />
                </div>
              </motion.div>
            )}

            {/* Step 3: Business Information */}
            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <h2 className="text-gray-900 mb-4">Business Information</h2>
                
                <div>
                  <Label htmlFor="minimumOrder">Minimum Order Amount ($)</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="minimumOrder"
                      type="number"
                      value={minimumOrder}
                      onChange={(e) => setMinimumOrder(e.target.value)}
                      className="pl-10"
                      placeholder="15"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="deliveryTime">Average Delivery Time (minutes)</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="deliveryTime"
                      type="number"
                      value={deliveryTime}
                      onChange={(e) => setDeliveryTime(e.target.value)}
                      className="pl-10"
                      placeholder="30"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="businessLicense">Business License Number</Label>
                  <Input
                    id="businessLicense"
                    value={businessLicense}
                    onChange={(e) => setBusinessLicense(e.target.value)}
                    placeholder="BL-123456789"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="fssaiNumber">FSSAI Number (Optional)</Label>
                  <Input
                    id="fssaiNumber"
                    value={fssaiNumber}
                    onChange={(e) => setFssaiNumber(e.target.value)}
                    placeholder="12345678901234"
                  />
                </div>

                <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                  <p className="text-sm text-gray-700">
                    <strong>Note:</strong> Your application will be reviewed by our team. 
                    You'll receive a confirmation email within 2-3 business days.
                  </p>
                </div>
              </motion.div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 mt-8">
              {step > 1 && (
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1">
                  <Button type="button" variant="outline" onClick={handleBack} className="w-full">
                    Back
                  </Button>
                </motion.div>
              )}
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1">
                {step < 3 ? (
                  <Button type="button" onClick={handleNext} className="w-full bg-orange-500 hover:bg-orange-600">
                    Next
                  </Button>
                ) : (
                  <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600">
                    Submit Application
                  </Button>
                )}
              </motion.div>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <button onClick={() => navigate('/login')} className="text-orange-500 hover:text-orange-600">
                Sign in
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
