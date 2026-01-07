import { useNavigate } from 'react-router';
import { useEffect, useState } from 'react';
import { Header } from '../components/Header';
import { KitchenCard } from '../components/KitchenCard';
import { SearchBar } from '../components/SearchBar';
import { useApp } from '../context/AppContext';
import { motion } from 'framer-motion';
import { Filter } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { kitchenAPI } from '../services/api';
import { RecommendationsSection } from '../components/recommendations/RecommendationsSection';
import { FeatureCards } from '../components/FeatureCards';

interface Kitchen {
  id: string;
  name: string;
  description: string;
  cuisine: string;
  rating: number;
  image: string;
  deliveryTime: string;
  minimumOrder: number;
}

export function HomePage() {
  const { currentUser } = useApp();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [cuisineFilter, setCuisineFilter] = useState('all');
  const [kitchens, setKitchens] = useState<Kitchen[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    if (currentUser.role !== 'customer') {
      navigate(currentUser.role === 'kitchen' ? '/kitchen' : '/admin');
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    async function fetchKitchens() {
      try {
        setLoading(true);
        const response: any = await kitchenAPI.getAll();
        const fetchedKitchens = (response.kitchens || []).map((k: any) => ({
          ...k,
          rating: k.rating || 4.5
        }));
        setKitchens(fetchedKitchens);
      } catch (error) {
        console.error('Error fetching kitchens:', error);
      } finally {
        setLoading(false);
      }
    }

    if (currentUser?.role === 'customer') {
      fetchKitchens();
    }
  }, [currentUser]);

  const filteredKitchens = kitchens.filter(kitchen => {
    const matchesSearch = kitchen.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      kitchen.cuisine.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCuisine = cuisineFilter === 'all' || kitchen.cuisine === cuisineFilter;
    return matchesSearch && matchesCuisine;
  });

  const cuisines = ['all', ...Array.from(new Set(kitchens.map(k => k.cuisine)))];

  if (!currentUser || currentUser.role !== 'customer') {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-16">
            <p className="text-gray-500">Loading kitchens...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-gray-900 mb-2">Cloud Kitchens Near You</h1>
          <p className="text-gray-600">Choose from our partner kitchens and get fresh food delivered to your door</p>
        </motion.div>

        {/* AI Recommendations */}
        <RecommendationsSection />

        {/* Quick Feature Access */}
        <FeatureCards />

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 flex flex-col sm:flex-row gap-4"
        >
          <div className="flex-1">
            <SearchBar
              onSearch={setSearchQuery}
              placeholder="Search kitchens or cuisines..."
            />
          </div>
          <Select value={cuisineFilter} onValueChange={setCuisineFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter cuisine" />
            </SelectTrigger>
            <SelectContent>
              {cuisines.map(cuisine => (
                <SelectItem key={cuisine} value={cuisine}>
                  {cuisine === 'all' ? 'All Cuisines' : cuisine}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </motion.div>

        {/* Results count */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-sm text-gray-600 mb-4"
        >
          Showing {filteredKitchens.length} kitchen{filteredKitchens.length !== 1 ? 's' : ''}
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
        >
          {filteredKitchens.map((kitchen, index) => (
            <KitchenCard key={kitchen.id} kitchen={kitchen} index={index} />
          ))}
        </motion.div>

        {filteredKitchens.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <p className="text-gray-500 mb-4">No kitchens found matching your criteria</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setCuisineFilter('all');
              }}
              className="text-orange-500 hover:text-orange-600"
            >
              Clear filters
            </button>
          </motion.div>
        )}
      </main>
    </div>
  );
}