import { useState, useEffect } from 'react';
import { Users, Clock, DollarSign, Copy, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';

interface GroupOrderParticipant {
    id: string;
    name: string;
    items: Array<{
        dishId: string;
        dishName: string;
        price: number;
        quantity: number;
    }>;
    total: number;
}

interface GroupOrder {
    id: string;
    hostId: string;
    hostName: string;
    participants: GroupOrderParticipant[];
    deadline: Date;
    status: 'active' | 'closed';
    createdAt: Date;
}

export function GroupOrderPage() {
    const [groupOrder, setGroupOrder] = useState<GroupOrder | null>(null);
    const [copied, setCopied] = useState(false);
    const [isHost, setIsHost] = useState(false);

    useEffect(() => {
        // Check if there's an active group order in localStorage
        const savedOrder = localStorage.getItem('activeGroupOrder');
        if (savedOrder) {
            setGroupOrder(JSON.parse(savedOrder));
        }
    }, []);

    const createGroupOrder = () => {
        const newOrder: GroupOrder = {
            id: `GO-${Date.now()}`,
            hostId: 'current-user',
            hostName: 'You',
            participants: [],
            deadline: new Date(Date.now() + 3600000), // 1 hour from now
            status: 'active',
            createdAt: new Date()
        };

        setGroupOrder(newOrder);
        setIsHost(true);
        localStorage.setItem('activeGroupOrder', JSON.stringify(newOrder));
        toast.success('Group order created! Share the link with friends');
    };

    const copyShareLink = () => {
        const link = `${window.location.origin}/group-order/${groupOrder?.id}`;
        navigator.clipboard.writeText(link);
        setCopied(true);
        toast.success('Link copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
    };

    const calculateTotal = () => {
        if (!groupOrder) return 0;
        return groupOrder.participants.reduce((sum, p) => sum + p.total, 0);
    };

    const calculateSplitAmount = () => {
        if (!groupOrder || groupOrder.participants.length === 0) return 0;
        return calculateTotal() / (groupOrder.participants.length + 1); // +1 for host
    };

    if (!groupOrder) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
                <div className="max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center"
                    >
                        <div className="inline-flex p-4 bg-gradient-to-br from-blue-500 to-purple-500 rounded-3xl mb-6">
                            <Users className="w-16 h-16 text-white" />
                        </div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-4">Group Ordering</h1>
                        <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                            Order together with friends, family, or colleagues. Everyone adds what they want, and split the bill easily!
                        </p>

                        <div className="bg-white rounded-3xl p-8 shadow-xl max-w-2xl mx-auto">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">How it works</h2>
                            <div className="space-y-4 text-left">
                                <div className="flex gap-4">
                                    <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                                        1
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">Create a group order</h3>
                                        <p className="text-sm text-gray-600">Start a new group order and set a deadline</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                                        2
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">Share the link</h3>
                                        <p className="text-sm text-gray-600">Send the link to your friends</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                                        3
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">Everyone adds items</h3>
                                        <p className="text-sm text-gray-600">Each person selects what they want</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                                        4
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">Place order & split bill</h3>
                                        <p className="text-sm text-gray-600">Review, place order, and split the cost</p>
                                    </div>
                                </div>
                            </div>

                            <Button
                                onClick={createGroupOrder}
                                className="w-full mt-8 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white py-6 text-lg"
                            >
                                <Users className="w-5 h-5 mr-2" />
                                Create Group Order
                            </Button>
                        </div>
                    </motion.div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl p-6 shadow-lg mb-6"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Group Order #{groupOrder.id}</h1>
                            <p className="text-gray-600">Host: {groupOrder.hostName}</p>
                        </div>
                        <div className="text-right">
                            <div className="flex items-center gap-2 text-orange-600 mb-1">
                                <Clock className="w-4 h-4" />
                                <span className="text-sm">Deadline: {new Date(groupOrder.deadline).toLocaleTimeString()}</span>
                            </div>
                            <div className="text-sm text-gray-600">
                                {groupOrder.participants.length} participants
                            </div>
                        </div>
                    </div>

                    {/* Share Link */}
                    <div className="mt-4 p-4 bg-blue-50 rounded-xl">
                        <p className="text-sm text-gray-700 mb-2">Share this link with friends:</p>
                        <div className="flex gap-2">
                            <Input
                                value={`${window.location.origin}/group-order/${groupOrder.id}`}
                                readOnly
                                className="flex-1"
                            />
                            <Button onClick={copyShareLink} variant="outline">
                                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            </Button>
                        </div>
                    </div>
                </motion.div>

                {/* Participants */}
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                    {groupOrder.participants.map((participant, index) => (
                        <motion.div
                            key={participant.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-white rounded-2xl p-6 shadow-lg"
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                                    {participant.name[0]}
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">{participant.name}</h3>
                                    <p className="text-sm text-gray-600">{participant.items.length} items</p>
                                </div>
                            </div>

                            <div className="space-y-2 mb-4">
                                {participant.items.map((item, i) => (
                                    <div key={i} className="flex justify-between text-sm">
                                        <span className="text-gray-700">{item.quantity}x {item.dishName}</span>
                                        <span className="font-medium">${item.price * item.quantity}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-4 border-t border-gray-200">
                                <div className="flex justify-between font-semibold">
                                    <span>Subtotal</span>
                                    <span className="text-orange-600">${participant.total}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Summary */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl p-8 text-white shadow-2xl"
                >
                    <h2 className="text-2xl font-bold mb-6">Order Summary</h2>

                    <div className="grid md:grid-cols-3 gap-6 mb-6">
                        <div>
                            <p className="text-white/80 text-sm mb-1">Total Amount</p>
                            <p className="text-3xl font-bold">${calculateTotal().toFixed(2)}</p>
                        </div>
                        <div>
                            <p className="text-white/80 text-sm mb-1">Split Equally</p>
                            <p className="text-3xl font-bold">${calculateSplitAmount().toFixed(2)}</p>
                            <p className="text-white/60 text-xs">per person</p>
                        </div>
                        <div>
                            <p className="text-white/80 text-sm mb-1">Participants</p>
                            <p className="text-3xl font-bold">{groupOrder.participants.length + 1}</p>
                        </div>
                    </div>

                    {isHost && (
                        <Button
                            className="w-full bg-white text-blue-600 hover:bg-gray-100 py-6 text-lg font-semibold"
                        >
                            <DollarSign className="w-5 h-5 mr-2" />
                            Place Order & Collect Payment
                        </Button>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
