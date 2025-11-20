"use client";
import { motion } from "framer-motion";
import Link from "next/link";

export default function ProductCard({ product }) {
    return (
        <Link href={`/product/${product.id}`}>
            <motion.div
                whileHover={{ y: -8 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer group border border-gray-100 h-full flex flex-col"
            >
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-50">
                    {product.imageBase64 ? (
                        <img
                            src={product.imageBase64}
                            alt={product.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300 bg-gray-50">
                            <span className="text-sm font-medium">No Image</span>
                        </div>
                    )}
                    <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm border border-gray-100">
                        <span className="font-bold text-gray-900 text-sm">${product.price.toLocaleString()}</span>
                    </div>
                </div>
                <div className="p-5 flex flex-col flex-grow">
                    <div className="mb-2">
                        <h3 className="font-bold text-gray-900 line-clamp-1 text-lg tracking-tight group-hover:text-blue-600 transition-colors">{product.title}</h3>
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-1">{product.category}</p>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-grow leading-relaxed">{product.description}</p>
                    <div className="flex items-center gap-3 pt-4 border-t border-gray-50 mt-auto">
                        {product.sellerAvatar ? (
                            <img src={product.sellerAvatar} alt={product.sellerName} className="w-8 h-8 rounded-full ring-2 ring-white shadow-sm" />
                        ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 ring-2 ring-white" />
                        )}
                        <span className="text-sm text-gray-600 font-medium truncate">{product.sellerName}</span>
                    </div>
                </div>
            </motion.div>
        </Link>
    );
}
