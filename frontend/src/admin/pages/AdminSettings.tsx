import { useState } from 'react';
import { Bell, Lock, User, Globe, CreditCard, Save } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Switch } from '../../components/ui/switch';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export function AdminSettings() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [orderUpdates, setOrderUpdates] = useState(true);

  const handleSave = () => {
    toast.success('Settings saved successfully!');
  };

  const sections = [
    {
      icon: User,
      title: 'Profile Settings',
      description: 'Manage your account information',
      fields: [
        { label: 'Full Name', type: 'text', value: 'Admin User' },
        { label: 'Email', type: 'email', value: 'admin@cloudkitchen.com' },
        { label: 'Phone', type: 'tel', value: '+1 (555) 123-4567' },
      ]
    },
    {
      icon: Bell,
      title: 'Notifications',
      description: 'Configure notification preferences',
      switches: [
        { label: 'Email Notifications', value: emailNotifications, onChange: setEmailNotifications },
        { label: 'Push Notifications', value: pushNotifications, onChange: setPushNotifications },
        { label: 'Order Updates', value: orderUpdates, onChange: setOrderUpdates },
      ]
    },
    {
      icon: Lock,
      title: 'Security',
      description: 'Update your password and security settings',
      fields: [
        { label: 'Current Password', type: 'password', value: '' },
        { label: 'New Password', type: 'password', value: '' },
        { label: 'Confirm Password', type: 'password', value: '' },
      ]
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-600">Manage your account and preferences</p>
      </motion.div>

      {sections.map((section, index) => {
        const Icon = section.icon;
        
        return (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-sm"
          >
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Icon className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h2 className="text-gray-900 mb-1">{section.title}</h2>
                <p className="text-sm text-gray-600">{section.description}</p>
              </div>
            </div>

            {section.fields && (
              <div className="space-y-4">
                {section.fields.map((field) => (
                  <div key={field.label}>
                    <Label htmlFor={field.label}>{field.label}</Label>
                    <Input
                      id={field.label}
                      type={field.type}
                      defaultValue={field.value}
                      className="mt-1"
                    />
                  </div>
                ))}
              </div>
            )}

            {section.switches && (
              <div className="space-y-4">
                {section.switches.map((switchItem) => (
                  <div key={switchItem.label} className="flex items-center justify-between">
                    <Label htmlFor={switchItem.label}>{switchItem.label}</Label>
                    <Switch
                      id={switchItem.label}
                      checked={switchItem.value}
                      onCheckedChange={switchItem.onChange}
                    />
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        );
      })}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Button 
          onClick={handleSave}
          className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 gap-2"
        >
          <Save className="w-4 h-4" />
          Save Changes
        </Button>
      </motion.div>
    </div>
  );
}
