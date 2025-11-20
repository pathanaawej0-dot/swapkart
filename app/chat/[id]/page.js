"use client";
import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/src/firebase";
import { doc, getDoc, updateDoc, arrayUnion, onSnapshot } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Send, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function ChatRoom() {
    const { id } = useParams();
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [otherUser, setOtherUser] = useState(null);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (!id || !user) return;

        const unsubscribe = onSnapshot(doc(db, "chats", id), async (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                setMessages(data.messages || []);

                // Fetch other user details if not already set
                if (!otherUser) {
                    const otherUserId = data.participants.find(uid => uid !== user.uid);
                    if (otherUserId) {
                        const userSnap = await getDoc(doc(db, "users", otherUserId));
                        if (userSnap.exists()) {
                            setOtherUser(userSnap.data());
                        }
                    }
                }
            }
        });

        return () => unsubscribe();
    }, [id, user, otherUser]);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const chatRef = doc(db, "chats", id);
            const messageData = {
                senderId: user.uid,
                text: newMessage,
                timestamp: new Date().toISOString()
            };

            await updateDoc(chatRef, {
                messages: arrayUnion(messageData),
                lastMessage: newMessage,
                lastMessageTimestamp: new Date().toISOString()
            });

            setNewMessage("");
        } catch (error) {
            console.error("Error sending message:", error);
        }
    };

    return (
        <ProtectedRoute>
            <div className="flex flex-col h-screen bg-gray-50">
                <Navbar />

                <div className="flex-1 max-w-4xl mx-auto w-full p-4 flex flex-col h-[calc(100vh-64px)]">
                    {/* Chat Header */}
                    <div className="bg-white p-4 rounded-t-2xl shadow-sm border border-gray-100 flex items-center gap-4 z-10">
                        <Link href="/chat" className="p-2 hover:bg-gray-100 rounded-full text-gray-600">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        {otherUser ? (
                            <div className="flex items-center gap-3">
                                {otherUser.photoURL ? (
                                    <img src={otherUser.photoURL} alt={otherUser.displayName} className="w-10 h-10 rounded-full border border-gray-200" />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-gray-200" />
                                )}
                                <div>
                                    <h2 className="font-semibold text-gray-900">{otherUser.displayName}</h2>
                                    <p className="text-xs text-green-600 flex items-center gap-1">
                                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                        Online
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="animate-pulse h-10 w-40 bg-gray-200 rounded-lg"></div>
                        )}
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 bg-white border-x border-gray-100 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg, index) => {
                            const isMe = user?.uid && msg.senderId === user.uid;
                            return (
                                <div key={index} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                                    <div
                                        className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${isMe
                                            ? "bg-blue-600 text-white rounded-br-none"
                                            : "bg-gray-100 text-gray-900 rounded-bl-none"
                                            }`}
                                    >
                                        {msg.text}
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="bg-white p-4 rounded-b-2xl shadow-sm border border-gray-100">
                        <form onSubmit={handleSendMessage} className="flex gap-2">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Type a message..."
                                className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                            />
                            <button
                                type="submit"
                                disabled={!newMessage.trim()}
                                className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    );
}
