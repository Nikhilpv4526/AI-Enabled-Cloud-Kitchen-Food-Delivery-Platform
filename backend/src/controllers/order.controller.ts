import { Response } from 'express';
import { prisma } from '../config/database';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth.middleware';

// Validation schemas
const OrderItemSchema = z.object({
    dishId: z.string(),
    quantity: z.number().min(1, 'Quantity must be at least 1'),
    specialInstructions: z.string().optional()
});

const AddressDataSchema = z.object({
    street: z.string(),
    city: z.string(),
    state: z.string(),
    zipCode: z.string(),
    country: z.string()
});

const CreateOrderSchema = z.object({
    kitchenId: z.string(),
    addressId: z.string(),
    addressData: AddressDataSchema.optional(), // For inline address creation
    items: z.array(OrderItemSchema).min(1, 'Order must have at least one item'),
    paymentMethod: z.enum(['card', 'cash', 'wallet']),
    specialInstructions: z.string().optional(),
    promoCode: z.string().optional()
});

const UpdateOrderStatusSchema = z.object({
    status: z.enum(['CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']),
    note: z.string().optional()
});

/**
 * Create a new order
 * Customer only
 */
export async function createOrder(req: AuthRequest, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        const userId = req.user.userId;
        const validatedData = CreateOrderSchema.parse(req.body);

        let addressId = validatedData.addressId;

        // Handle inline address creation
        if (validatedData.addressId === 'temp' && validatedData.addressData) {
            // Create a new address for the user
            const newAddress = await prisma.address.create({
                data: {
                    userId,
                    label: 'Delivery Address',
                    street: validatedData.addressData.street,
                    city: validatedData.addressData.city,
                    state: validatedData.addressData.state,
                    zipCode: validatedData.addressData.zipCode,
                    country: validatedData.addressData.country,
                    isDefault: false
                }
            });
            addressId = newAddress.id;
        } else {
            // Verify existing address belongs to user
            const address = await prisma.address.findUnique({
                where: { id: validatedData.addressId }
            });

            if (!address || address.userId !== userId) {
                return res.status(404).json({ message: 'Address not found or does not belong to you' });
            }
        }

        // Verify kitchen exists and is approved
        const kitchen = await prisma.kitchen.findUnique({
            where: { id: validatedData.kitchenId }
        });

        if (!kitchen) {
            return res.status(404).json({ message: 'Kitchen not found' });
        }

        if (!kitchen.isApproved || !kitchen.isActive) {
            return res.status(400).json({ message: 'Kitchen is not available for orders' });
        }

        // Fetch all dishes and validate
        const dishIds = validatedData.items.map(item => item.dishId);
        const dishes = await prisma.dish.findMany({
            where: { id: { in: dishIds } }
        });

        if (dishes.length !== dishIds.length) {
            return res.status(404).json({ message: 'One or more dishes not found' });
        }

        // Verify all dishes are from the same kitchen
        const allFromSameKitchen = dishes.every(dish => dish.kitchenId === validatedData.kitchenId);
        if (!allFromSameKitchen) {
            return res.status(400).json({ message: 'All items must be from the same kitchen' });
        }

        // Verify all dishes are available
        const unavailableDishes = dishes.filter(dish => !dish.isAvailable);
        if (unavailableDishes.length > 0) {
            return res.status(400).json({
                message: 'Some items are not available',
                unavailableDishes: unavailableDishes.map(d => d.name)
            });
        }

        // Calculate prices
        let subtotal = 0;
        const orderItems = validatedData.items.map(item => {
            const dish = dishes.find(d => d.id === item.dishId)!;
            const itemTotal = dish.price * item.quantity;
            subtotal += itemTotal;
            return {
                dishId: item.dishId,
                quantity: item.quantity,
                price: dish.price,
                specialInstructions: item.specialInstructions
            };
        });

        // Check minimum order
        if (subtotal < kitchen.minimumOrder) {
            return res.status(400).json({
                message: `Minimum order amount is $${kitchen.minimumOrder}`,
                currentTotal: subtotal,
                minimumRequired: kitchen.minimumOrder
            });
        }

        // Calculate fees
        const tax = subtotal * 0.08; // 8% tax
        const deliveryFee = 5.00; // Fixed delivery fee
        const discount = 0; // TODO: Apply promo code logic
        const total = subtotal + tax + deliveryFee - discount;

        // Get user info for phone
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { phone: true }
        });

        // Estimate delivery time (current time + kitchen delivery time)
        const deliveryTimeMinutes = parseInt(kitchen.deliveryTime.split('-')[1] || '45');
        const estimatedDeliveryTime = new Date(Date.now() + deliveryTimeMinutes * 60 * 1000);

        // Create order
        const order = await prisma.order.create({
            data: {
                userId,
                kitchenId: validatedData.kitchenId,
                addressId: addressId, // Use the addressId variable (either new or existing)
                subtotal,
                deliveryFee,
                tax,
                discount,
                total,
                status: 'PENDING',
                paymentStatus: 'PENDING',
                paymentMethod: validatedData.paymentMethod,
                customerPhone: user?.phone || '',
                estimatedDeliveryTime,
                specialInstructions: validatedData.specialInstructions,
                itemIds: [],
                statusHistoryIds: []
            }
        });

        // Create order items
        const createdItems = await Promise.all(
            orderItems.map(item =>
                prisma.orderItem.create({
                    data: {
                        orderId: order.id,
                        ...item
                    }
                })
            )
        );

        // Create initial status history
        const statusHistory = await prisma.orderStatusHistory.create({
            data: {
                orderId: order.id,
                status: 'PENDING',
                note: 'Order placed'
            }
        });

        // Update order with item IDs and status history IDs
        await prisma.order.update({
            where: { id: order.id },
            data: {
                itemIds: createdItems.map(item => item.id),
                statusHistoryIds: [statusHistory.id]
            }
        });

        // TODO: Send real-time notification to kitchen via Socket.io
        // TODO: Create notification record

        res.status(201).json({
            message: 'Order placed successfully',
            order: {
                ...order,
                items: createdItems
            }
        });
    } catch (err) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({
                message: 'Validation error',
                errors: err.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
            });
        }
        console.error('Create order error:', err);
        res.status(500).json({ message: 'Could not create order', error: err });
    }
}

/**
 * Get order by ID
 * Owner, kitchen, or admin only
 */
export async function getOrderById(req: AuthRequest, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        const { id } = req.params;
        const userId = req.user.userId;
        const userRole = req.user.role;

        const order = await prisma.order.findUnique({
            where: { id }
        });

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Authorization check
        const isOwner = order.userId === userId;
        const isKitchenOwner = userRole === 'KITCHEN' && await checkKitchenOwnership(userId, order.kitchenId);
        const isAdmin = userRole === 'ADMIN';

        if (!isOwner && !isKitchenOwner && !isAdmin) {
            return res.status(403).json({ message: 'Not authorized to view this order' });
        }

        // Fetch order items with dish details
        const items = await Promise.all(
            order.itemIds.map(async (itemId) => {
                const item = await prisma.orderItem.findUnique({ where: { id: itemId } });
                if (!item) return null;
                const dish = await prisma.dish.findUnique({ where: { id: item.dishId } });
                return { ...item, dish };
            })
        );

        // Fetch status history
        const statusHistory = await Promise.all(
            order.statusHistoryIds.map(historyId =>
                prisma.orderStatusHistory.findUnique({ where: { id: historyId } })
            )
        );

        // Fetch kitchen and address details
        const kitchen = await prisma.kitchen.findUnique({ where: { id: order.kitchenId } });
        const address = await prisma.address.findUnique({ where: { id: order.addressId } });

        res.json({
            ...order,
            items: items.filter(item => item !== null),
            statusHistory: statusHistory.filter(h => h !== null),
            kitchen,
            address
        });
    } catch (err) {
        console.error('Get order error:', err);
        res.status(500).json({ message: 'Could not fetch order', error: err });
    }
}

/**
 * Get customer's order history
 */
export async function getMyOrders(req: AuthRequest, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        const userId = req.user.userId;

        const orders = await prisma.order.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });

        // Fetch kitchen, items, and address details for each order
        const ordersWithDetails = await Promise.all(
            orders.map(async (order) => {
                const kitchen = await prisma.kitchen.findUnique({
                    where: { id: order.kitchenId },
                    select: { id: true, name: true, image: true, cuisine: true }
                });

                // Fetch order items
                const orderItems = await prisma.orderItem.findMany({
                    where: { orderId: order.id }
                });

                // Fetch dish details for each item
                const itemsWithDish = await Promise.all(
                    orderItems.map(async (item) => {
                        const dish = await prisma.dish.findUnique({
                            where: { id: item.dishId },
                            select: { id: true, name: true, image: true, price: true }
                        });
                        return { ...item, dish };
                    })
                );

                // Fetch address
                const address = await prisma.address.findUnique({
                    where: { id: order.addressId }
                });

                return { ...order, kitchen, items: itemsWithDish, address };
            })
        );

        res.json({
            count: ordersWithDetails.length,
            orders: ordersWithDetails
        });
    } catch (err) {
        console.error('Get my orders error:', err);
        res.status(500).json({ message: 'Could not fetch orders', error: err });
    }
}

/**
 * Get kitchen's orders
 * Kitchen owner only
 */
export async function getKitchenOrders(req: AuthRequest, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        const userId = req.user.userId;
        const { status } = req.query;

        console.log('🔍 getKitchenOrders - Looking for kitchen with userId:', userId);
        console.log('🔍 User ID type:', typeof userId);

        // Try to get kitchen owned by user (primary method)
        let kitchen = await prisma.kitchen.findUnique({
            where: { ownerId: userId }
        });

        console.log('🏪 Kitchen found by ownerId:', kitchen ? 'Yes' : 'No');

        // If not found, try alternative method: get user's kitchenId
        if (!kitchen) {
            console.log('⚠️ Kitchen not found by ownerId, trying user.kitchenId approach...');
            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: { id: true, email: true, role: true, kitchenId: true }
            });
            console.log('👤 User data:', user);

            if (user && user.kitchenId) {
                kitchen = await prisma.kitchen.findUnique({
                    where: { id: user.kitchenId }
                });
                console.log('🏪 Kitchen found by user.kitchenId:', kitchen ? 'Yes' : 'No');
            }
        }

        if (!kitchen) {
            console.error('❌ No kitchen found for user:', userId);
            return res.status(404).json({ message: 'No kitchen found for this user' });
        }

        console.log('✅ Kitchen found:', kitchen.id, kitchen.name);

        // Build filter
        const filter: any = { kitchenId: kitchen.id };
        if (status) {
            filter.status = String(status).toUpperCase();
        }

        const orders = await prisma.order.findMany({
            where: filter,
            orderBy: { createdAt: 'desc' }
        });

        // Fetch customer details for each order
        const ordersWithCustomer = await Promise.all(
            orders.map(async (order) => {
                const customer = await prisma.user.findUnique({
                    where: { id: order.userId },
                    select: { id: true, name: true, email: true, phone: true }
                });
                const address = await prisma.address.findUnique({
                    where: { id: order.addressId }
                });

                // Fetch order items and populate dish details
                const orderItems = await prisma.orderItem.findMany({
                    where: { id: { in: order.itemIds } }
                });

                const itemsWithDishes = await Promise.all(
                    orderItems.map(async (item) => {
                        const dish = await prisma.dish.findUnique({
                            where: { id: item.dishId },
                            select: { id: true, name: true, price: true, image: true, category: true }
                        });
                        return {
                            quantity: item.quantity,
                            price: item.price,
                            dish
                        };
                    })
                );

                return { ...order, customer, address, items: itemsWithDishes };
            })
        );

        res.json({
            count: ordersWithCustomer.length,
            orders: ordersWithCustomer
        });
    } catch (err) {
        console.error('Get kitchen orders error:', err);
        res.status(500).json({ message: 'Could not fetch kitchen orders', error: err });
    }
}

/**
 * Get all orders (Admin only)
 */
export async function getAllOrders(req: AuthRequest, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        const userRole = req.user.role;

        // Only admins can access all orders
        if (userRole !== 'ADMIN') {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const { status } = req.query;

        // Build filter
        const filter: any = {};
        if (status) {
            filter.status = String(status).toUpperCase();
        }

        const orders = await prisma.order.findMany({
            where: filter,
            orderBy: { createdAt: 'desc' }
        });

        // Fetch customer and kitchen details for each order
        const ordersWithDetails = await Promise.all(
            orders.map(async (order) => {
                const customer = await prisma.user.findUnique({
                    where: { id: order.userId },
                    select: { id: true, name: true, email: true, phone: true }
                });
                const kitchen = await prisma.kitchen.findUnique({
                    where: { id: order.kitchenId },
                    select: { id: true, name: true, cuisine: true, image: true }
                });
                const address = await prisma.address.findUnique({
                    where: { id: order.addressId }
                });
                return { ...order, customer, kitchen, address };
            })
        );

        res.json({
            count: ordersWithDetails.length,
            orders: ordersWithDetails
        });
    } catch (err) {
        console.error('Get all orders error:', err);
        res.status(500).json({ message: 'Could not fetch orders', error: err });
    }
}

/**
 * Update order status
 * Kitchen owner or admin only
 */
export async function updateOrderStatus(req: AuthRequest, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        const { id } = req.params;
        const userId = req.user.userId;
        const userRole = req.user.role;

        const validatedData = UpdateOrderStatusSchema.parse(req.body);

        // Get order
        const order = await prisma.order.findUnique({
            where: { id }
        });

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Authorization check
        const isKitchenOwner = await checkKitchenOwnership(userId, order.kitchenId);
        const isAdmin = userRole === 'ADMIN';

        if (!isKitchenOwner && !isAdmin) {
            return res.status(403).json({ message: 'Not authorized to update this order' });
        }

        // Validate status transition
        const validTransitions: Record<string, string[]> = {
            'PENDING': ['CONFIRMED', 'CANCELLED'],
            'CONFIRMED': ['PREPARING', 'CANCELLED'],
            'PREPARING': ['READY', 'CANCELLED'],
            'READY': ['OUT_FOR_DELIVERY'],
            'OUT_FOR_DELIVERY': ['DELIVERED'],
            'DELIVERED': [],
            'CANCELLED': []
        };

        const allowedStatuses = validTransitions[order.status] || [];
        if (!allowedStatuses.includes(validatedData.status)) {
            return res.status(400).json({
                message: `Cannot transition from ${order.status} to ${validatedData.status}`,
                currentStatus: order.status,
                allowedTransitions: allowedStatuses
            });
        }

        // Update order status
        const updatedOrder = await prisma.order.update({
            where: { id },
            data: {
                status: validatedData.status,
                actualDeliveryTime: validatedData.status === 'DELIVERED' ? new Date() : order.actualDeliveryTime
            }
        });

        // Create status history entry
        const statusHistory = await prisma.orderStatusHistory.create({
            data: {
                orderId: id,
                status: validatedData.status,
                note: validatedData.note || `Status changed to ${validatedData.status}`
            }
        });

        // Update order with new status history ID
        await prisma.order.update({
            where: { id },
            data: {
                statusHistoryIds: [...order.statusHistoryIds, statusHistory.id]
            }
        });

        // TODO: Send real-time notification via Socket.io
        // TODO: Create notification record for customer

        res.json({
            message: 'Order status updated successfully',
            order: updatedOrder
        });
    } catch (err) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({
                message: 'Validation error',
                errors: err.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
            });
        }
        console.error('Update order status error:', err);
        res.status(500).json({ message: 'Could not update order status', error: err });
    }
}

// Helper function to check kitchen ownership
async function checkKitchenOwnership(userId: string, kitchenId: string): Promise<boolean> {
    const kitchen = await prisma.kitchen.findUnique({
        where: { id: kitchenId }
    });
    return kitchen?.ownerId === userId;
}
