"use client";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Search, LogOut, PlusCircle, MessageCircle, User } from "lucide-react";

export default function Navbar() {
    const { user, googleSignIn, logOut } = useAuth();

    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm transition-all duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2.5 group">
                        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-blue-200 shadow-lg group-hover:scale-105 transition-transform duration-200">
                            S
                        </div>
                        <span className="text-xl font-bold text-gray-900 tracking-tight group-hover:text-blue-600 transition-colors">SwapKart</span>
                    </Link>

                    {/* Search Bar - Hidden on mobile, visible on md+ */}
                    <div className="hidden md:flex flex-1 max-w-lg mx-8">
                        <div className="relative w-full group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                            </div>
                            <input
                                type="text"
                                className="block w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-full leading-5 bg-gray-50/50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-500 sm:text-sm transition-all duration-200 shadow-sm"
                                placeholder="Search for items..."
                            />
                        </div>
                    </div>

                    {/* Right Side Actions */}
                    <div className="flex items-center gap-3 sm:gap-4">
                        {user ? (
                            <>
                                <Link href="/sell" className="hidden sm:flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all shadow-blue-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-sm font-medium">
                                    <PlusCircle className="w-4 h-4" />
                                    Sell Item
                                </Link>
                                <Link href="/chat" className="p-2.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all relative">
                                    <MessageCircle className="w-6 h-6" />
                                    {/* Notification dot could go here */}
                                </Link>
                                <div className="relative group">
                                    <button className="flex items-center gap-2 focus:outline-none ml-1">
                                        {user.photoURL ? (
                                            <img src={user.photoURL} alt={user.displayName} className="w-9 h-9 rounded-full border-2 border-white shadow-sm ring-1 ring-gray-100" />
                                        ) : (
                                            <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center border-2 border-white shadow-sm">
                                                <User className="w-5 h-5 text-gray-400" />
                                            </div>
                                        )}
                                    </button>
                                    {/* Dropdown Menu */}
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl py-2 border border-gray-100 hidden group-hover:block transform opacity-0 group-hover:opacity-100 transition-all duration-200 origin-top-right z-50">
                                        <div className="px-4 py-3 border-b border-gray-50 mb-1">
                                            <p className="text-sm font-semibold text-gray-900 truncate">{user.displayName}</p>
                                            <p className="text-xs text-gray-500 truncate mt-0.5">{user.email}</p>
                                        </div>
                                        <Link href="/sell" className="block sm:hidden px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600 transition-colors">
                                            Sell Item
                                        </Link>
                                        <button
                                            onClick={logOut}
                                            className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            Sign Out
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <button
                                onClick={googleSignIn}
                                className="px-6 py-2.5 bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm font-medium"
                            >
                                Sign In
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
