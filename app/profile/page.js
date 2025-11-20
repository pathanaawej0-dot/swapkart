"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/src/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import ProductCard from "@/components/ProductCard";
import { User, Mail, Calendar, Package, LogOut, Edit2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
    const { user, logOut } = useAuth();
    const router = useRouter();
    const [userProducts, setUserProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalChats: 0,
    });

    useEffect(() => {
        const fetchUserData = async () => {
            if (!user) return;

            try {
                // Fetch user's products
                const productsQuery = query(
                    collection(db, "products"),
                    where("sellerId", "==", user.uid)
                );
                const productsSnapshot = await getDocs(productsQuery);
                const products = productsSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setUserProducts(products);

                // Fetch user's chats count
                const chatsQuery = query(
                    collection(db, "chats"),
                    where("participants", "array-contains", user.uid)
                );
                const chatsSnapshot = await getDocs(chatsQuery);

                setStats({
                    totalProducts: products.length,
                    totalChats: chatsSnapshot.size,
                });
            } catch (error) {
                console.error("Error fetching user data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [user]);

    const handleLogout = () => {
        logOut();
        router.push("/");
    };

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-gray-50">
                <Navbar />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Profile Header */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
                        {/* Cover Image / Gradient */}
                        <div className="h-32 bg-gradient-to-r from-blue-500 to-blue-700"></div>

                        {/* Profile Info */}
                        <div className="px-6 pb-6">
                            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-16 sm:-mt-12">
                                {/* Profile Picture */}
                                <div className="relative">
                                    {user?.photoURL ? (
                                        <img
                                            src={user.photoURL}
                                            alt={user.displayName}
                                            className="w-28 h-28 rounded-full border-4 border-white shadow-lg ring-2 ring-gray-100"
                                        />
                                    ) : (
                                        <div className="w-28 h-28 rounded-full border-4 border-white shadow-lg bg-gray-100 flex items-center justify-center ring-2 ring-gray-100">
                                            <User className="w-16 h-16 text-gray-400" />
                                        </div>
                                    )}
                                    <button className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                                        <Edit2 className="w-4 h-4 text-gray-600" />
                                    </button>
                                </div>

                                {/* User Details */}
                                <div className="flex-1 text-center sm:text-left mt-4 sm:mt-0">
                                    <h1 className="text-2xl font-bold text-gray-900">{user?.displayName}</h1>
                                    <div className="flex flex-col sm:flex-row items-center gap-3 mt-2 text-sm text-gray-500">
                                        <div className="flex items-center gap-1">
                                            <Mail className="w-4 h-4" />
                                            <span>{user?.email}</span>
                                        </div>
                                        <div className="hidden sm:block w-1 h-1 bg-gray-300 rounded-full"></div>
                                        <div className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            <span>Joined {new Date(user?.metadata?.creationTime).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-3 mt-4 sm:mt-0">
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-2 px-5 py-2.5 bg-red-50 text-red-600 rounded-full hover:bg-red-100 transition-all text-sm font-medium border border-red-100"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Logout
                                    </button>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-gray-100">
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-gray-900">{stats.totalProducts}</div>
                                    <div className="text-sm text-gray-500 mt-1">Products Listed</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-gray-900">{stats.totalChats}</div>
                                    <div className="text-sm text-gray-500 mt-1">Active Chats</div>
                                </div>
                                <div className="text-center hidden sm:block">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {user?.metadata?.lastSignInTime ? new Date(user.metadata.lastSignInTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
                                    </div>
                                    <div className="text-sm text-gray-500 mt-1">Last Active</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* My Products Section */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <Package className="w-5 h-5 text-gray-600" />
                                <h2 className="text-xl font-bold text-gray-900">My Listed Products</h2>
                            </div>
                            <span className="text-sm text-gray-500">{stats.totalProducts} items</span>
                        </div>

                        {loading ? (
                            <div className="flex justify-center py-12">
                                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
                            </div>
                        ) : userProducts.length === 0 ? (
                            <div className="text-center py-12">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Package className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No products listed yet</h3>
                                <p className="text-gray-500 mb-6">Start selling by listing your first item!</p>
                                <button
                                    onClick={() => router.push('/sell')}
                                    className="px-5 py-2.5 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors text-sm font-medium"
                                >
                                    List Your First Item
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                {userProducts.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    );
}
