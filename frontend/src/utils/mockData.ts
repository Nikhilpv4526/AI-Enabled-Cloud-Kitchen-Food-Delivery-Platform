import type { Dish } from '../context/AppContext';

export interface CloudKitchen {
  id: string;
  name: string;
  description: string;
  cuisine: string;
  rating: number;
  image: string;
  deliveryTime: string;
  minimumOrder: number;
}

export const mockCloudKitchens: CloudKitchen[] = [
  {
    id: '1',
    name: 'Bella Italia',
    description: 'Authentic Italian cuisine from the heart of Rome',
    cuisine: 'Italian',
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
    deliveryTime: '25-35 min',
    minimumOrder: 15,
  },
  {
    id: '2',
    name: 'Spice Route',
    description: 'Traditional Indian flavors and aromatic spices',
    cuisine: 'Indian',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
    deliveryTime: '30-40 min',
    minimumOrder: 12,
  },
  {
    id: '3',
    name: 'Tokyo Express',
    description: 'Fresh sushi and Japanese delicacies',
    cuisine: 'Japanese',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=800',
    deliveryTime: '35-45 min',
    minimumOrder: 20,
  },
  {
    id: '4',
    name: 'Bangkok Street',
    description: 'Authentic Thai street food experience',
    cuisine: 'Thai',
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800',
    deliveryTime: '25-35 min',
    minimumOrder: 15,
  },
  {
    id: '5',
    name: 'Mediterranean Delight',
    description: 'Fresh Mediterranean and Greek specialties',
    cuisine: 'Mediterranean',
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800',
    deliveryTime: '20-30 min',
    minimumOrder: 10,
  },
  {
    id: '6',
    name: 'Burger House',
    description: 'Gourmet burgers and American classics',
    cuisine: 'American',
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800',
    deliveryTime: '20-25 min',
    minimumOrder: 12,
  },
];

export const mockDishes: Dish[] = [
  {
    id: '1',
    name: 'Margherita Pizza',
    description: 'Classic Italian pizza with fresh mozzarella, basil, and tomato sauce on a crispy thin crust.',
    price: 12.99,
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800',
    category: 'Pizza',
    preparationTime: 20,
    kitchenId: '1',
  },
  {
    id: '2',
    name: 'Chicken Tikka Masala',
    description: 'Tender chicken pieces in a rich, creamy tomato-based sauce with aromatic spices.',
    price: 15.99,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800',
    category: 'Main Course',
    preparationTime: 25,
    kitchenId: '2',
  },
  {
    id: '3',
    name: 'Caesar Salad',
    description: 'Fresh romaine lettuce with parmesan cheese, croutons, and classic Caesar dressing.',
    price: 9.99,
    rating: 4.3,
    image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=800',
    category: 'Salads',
    preparationTime: 10,
    kitchenId: '5',
  },
  {
    id: '4',
    name: 'Beef Burger',
    description: 'Juicy beef patty with lettuce, tomato, onions, pickles, and special sauce on a toasted bun.',
    price: 13.99,
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
    category: 'Burgers',
    preparationTime: 15,
    kitchenId: '6',
  },
  {
    id: '5',
    name: 'Pad Thai',
    description: 'Stir-fried rice noodles with shrimp, peanuts, bean sprouts, and tamarind sauce.',
    price: 14.99,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800',
    category: 'Noodles',
    preparationTime: 20,
    kitchenId: '4',
  },
  {
    id: '6',
    name: 'Sushi Platter',
    description: 'Assorted sushi rolls with salmon, tuna, and vegetables, served with wasabi and soy sauce.',
    price: 22.99,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800',
    category: 'Sushi',
    preparationTime: 30,
    kitchenId: '3',
  },
  {
    id: '7',
    name: 'Pasta Carbonara',
    description: 'Creamy pasta with pancetta, eggs, parmesan, and black pepper.',
    price: 14.99,
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800',
    category: 'Pasta',
    preparationTime: 18,
    kitchenId: '1',
  },
  {
    id: '8',
    name: 'Greek Gyro',
    description: 'Seasoned lamb and beef with tzatziki sauce, tomatoes, and onions in warm pita bread.',
    price: 11.99,
    rating: 4.4,
    image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800',
    category: 'Wraps',
    preparationTime: 15,
    kitchenId: '5',
  },
  {
    id: '9',
    name: 'Butter Chicken',
    description: 'Tender chicken in a rich, creamy tomato and butter sauce with Indian spices.',
    price: 16.99,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800',
    category: 'Main Course',
    preparationTime: 25,
    kitchenId: '2',
  },
  {
    id: '10',
    name: 'Salmon Sashimi',
    description: 'Fresh sliced salmon served with wasabi and soy sauce.',
    price: 18.99,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1617196034183-421b4917c92d?w=800',
    category: 'Sushi',
    preparationTime: 15,
    kitchenId: '3',
  },
  {
    id: '11',
    name: 'Green Curry',
    description: 'Spicy Thai green curry with coconut milk, vegetables, and your choice of protein.',
    price: 15.99,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=800',
    category: 'Curry',
    preparationTime: 22,
    kitchenId: '4',
  },
  {
    id: '12',
    name: 'Crispy Chicken Wings',
    description: 'Perfectly seasoned and fried chicken wings with your choice of sauce.',
    price: 12.99,
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=800',
    category: 'Appetizers',
    preparationTime: 18,
    kitchenId: '6',
  },
];

export function getDishesByKitchen(kitchenId: string): Dish[] {
  return mockDishes.filter((dish) => dish.kitchenId === kitchenId);
}

export function getKitchenById(kitchenId: string): CloudKitchen | undefined {
  return mockCloudKitchens.find((kitchen) => kitchen.id === kitchenId);
}
