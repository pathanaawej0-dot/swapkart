"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/src/firebase";
import { collection, query, where, onSnapshot, doc, getDoc } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import Link from "next/link";
import { MessageSquare } from "lucide-react";

export default function ChatList() {
    const { user } = useAuth();
    const [chats, setChats] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const q = query(
            collection(db, "chats"),
            where("participants", "array-contains", user.uid)
        );

        const unsubscribe = onSnapshot(q, async (snapshot) => {
            const chatData = await Promise.all(snapshot.docs.map(async (chatDoc) => {
                const data = chatDoc.data();
                // Find the other participant
                const otherUserId = data.participants.find(id => id !== user.uid);
                let otherUser = { displayName: "Unknown User", photoURL: null };

                if (otherUserId) {
                    const userSnap = await getDoc(doc(db, "users", otherUserId));
                    if (userSnap.exists()) {
                        otherUser = userSnap.data();
                    }
                }

                return {
                    id: chatDoc.id,
                    ...data,
                    otherUser
                };
            }));

            setChats(chatData);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-3xl mx-auto px-4 py-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-6">Messages</h1>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        {loading ? (
                            <div className="p-8 text-center text-gray-500">Loading chats...</div>
                        ) : chats.length === 0 ? (
                            <div className="p-12 text-center flex flex-col items-center">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                    <MessageSquare className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900">No messages yet</h3>
                                <p className="text-gray-500 mt-1">Start a conversation from a product page.</p>
                                <Link href="/" className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-full text-sm font-medium hover:bg-blue-700 transition-colors">
                                    Explore Products
                                </Link>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-100">
                                {chats.map((chat) => (
                                    <Link
                                        key={chat.id}
                                        href={`/chat/${chat.id}`}
                                        className="block p-4 hover:bg-gray-50 transition-colors"
                                    >
                                        <div className="flex items-center gap-4">
                                            {chat.otherUser.photoURL ? (
                                                <img src={chat.otherUser.photoURL} alt={chat.otherUser.displayName} className="w-12 h-12 rounded-full border border-gray-200" />
                                            ) : (
                                                <div className="w-12 h-12 rounded-full bg-gray-200" />
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-baseline mb-1">
                                                    <h3 className="font-semibold text-gray-900 truncate">{chat.otherUser.displayName}</h3>
                                                    {/* Timestamp could go here */}
                                                </div>
                                                <p className="text-sm text-gray-500 truncate">
                                                    {chat.lastMessage || "Start chatting..."}
                                                </p>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    );
}
