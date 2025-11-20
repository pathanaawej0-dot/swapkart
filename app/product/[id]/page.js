"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { db } from "@/src/firebase";
import { doc, getDoc, collection, query, where, getDocs, addDoc } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import { MessageCircle, ArrowLeft, Share2, Heart } from "lucide-react";
import Link from "next/link";

export default function ProductDetails() {
    const { id } = useParams();
    const { user } = useAuth();
    const router = useRouter();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [chatLoading, setChatLoading] = useState(false);

    useEffect(() => {
        const fetchProduct = async () => {
            if (!id) return;
            try {
                const docRef = doc(db, "products", id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setProduct({ id: docSnap.id, ...docSnap.data() });
                } else {
                    console.log("No such document!");
                }
            } catch (error) {
                console.error("Error getting document:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleChat = async () => {
        if (!user) {
            alert("Please sign in to chat with the seller.");
            return;
        }
        if (user.uid === product.sellerId) {
            alert("You cannot chat with yourself!");
            return;
        }

        setChatLoading(true);
        try {
            // Check if chat already exists
            const chatsRef = collection(db, "chats");
            const q = query(
                chatsRef,
                where("participants", "array-contains", user.uid)
            );
            const querySnapshot = await getDocs(q);

            let existingChat = null;
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                if (data.participants.includes(product.sellerId)) {
                    existingChat = { id: doc.id, ...data };
                }
            });

            if (existingChat) {
                router.push(`/chat/${existingChat.id}`);
            } else {
                // Create new chat
                const newChatRef = await addDoc(chatsRef, {
                    participants: [user.uid, product.sellerId],
                    createdAt: new Date().toISOString(),
                    lastMessage: "",
                    lastMessageTimestamp: new Date().toISOString(),
                    productTitle: product.title // Optional context
                });
                router.push(`/chat/${newChatRef.id}`);
            }
        } catch (error) {
            console.error("Error initiating chat:", error);
            alert("Failed to start chat.");
        } finally {
            setChatLoading(false);
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div></div>;
    if (!product) return <div className="min-h-screen flex items-center justify-center">Product not found</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <Link href="/" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Marketplace
                </Link>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-2">
                        {/* Image Section */}
                        <div className="bg-gray-100 aspect-square md:aspect-auto relative">
                            <img
                                src={product.imageBase64}
                                alt={product.title}
                                className="w-full h-full object-contain p-4"
                            />
                        </div>

                        {/* Details Section */}
                        <div className="p-8 md:p-12 flex flex-col">
                            <div className="flex justify-between items-start">
                                <div>
                                    <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold tracking-wide uppercase mb-2">
                                        {product.category}
                                    </span>
                                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.title}</h1>
                                    <p className="text-4xl font-bold text-gray-900 mb-6">${product.price}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-red-500 transition-colors">
                                        <Heart className="w-6 h-6" />
                                    </button>
                                    <button className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-blue-500 transition-colors">
                                        <Share2 className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>

                            <div className="prose prose-sm text-gray-600 mb-8 flex-grow">
                                <h3 className="text-gray-900 font-semibold mb-2">Description</h3>
                                <p>{product.description}</p>
                            </div>

                            {/* Seller Info & Action */}
                            <div className="border-t border-gray-100 pt-6 mt-auto">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        {product.sellerAvatar ? (
                                            <img src={product.sellerAvatar} alt={product.sellerName} className="w-12 h-12 rounded-full border border-gray-200" />
                                        ) : (
                                            <div className="w-12 h-12 rounded-full bg-gray-200" />
                                        )}
                                        <div>
                                            <p className="font-medium text-gray-900">{product.sellerName}</p>
                                            <p className="text-xs text-gray-500">Seller</p>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handleChat}
                                    disabled={chatLoading}
                                    className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-70"
                                >
                                    <MessageCircle className="w-5 h-5" />
                                    {chatLoading ? "Starting Chat..." : "Chat with Seller"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
