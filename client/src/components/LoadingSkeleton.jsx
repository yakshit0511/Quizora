import React from 'react';

export default function LoadingSkeleton({ type }) {
    const baseClasses = "relative overflow-hidden bg-[#13131a] border border-white/5 rounded-2xl before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-primary/20 before:to-transparent";

    if (type === 'stat') {
        return (
            <div className={`${baseClasses} p-6 h-32`}>
                <div className="w-10 h-10 rounded-lg bg-white/5 mb-4"></div>
                <div className="w-1/2 h-4 rounded bg-white/5 mb-2"></div>
                <div className="w-1/3 h-8 rounded bg-white/10"></div>
            </div>
        );
    }

    if (type === 'card') {
        return (
            <div className={`${baseClasses} p-6 h-64 flex flex-col`}>
                <div className="flex justify-between mb-4">
                    <div className="w-16 h-6 rounded bg-white/5"></div>
                    <div className="w-16 h-6 rounded bg-white/5"></div>
                </div>
                <div className="w-3/4 h-6 rounded bg-white/10 mb-3"></div>
                <div className="w-full h-4 rounded bg-white/5 mb-2"></div>
                <div className="w-5/6 h-4 rounded bg-white/5 mb-6"></div>

                <div className="mt-auto flex justify-between mb-4">
                    <div className="w-24 h-4 rounded bg-white/5"></div>
                    <div className="w-24 h-4 rounded bg-white/5"></div>
                </div>
                <div className="flex gap-2 pt-4 border-t border-white/5">
                    <div className="h-10 flex-1 rounded bg-white/5"></div>
                    <div className="h-10 w-10 rounded bg-white/5"></div>
                    <div className="h-10 w-10 rounded bg-white/5"></div>
                </div>
            </div>
        );
    }

    if (type === 'table') {
        return (
            <div className="w-full">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className={`${baseClasses} h-16 w-full rounded-none border-b border-t-0 border-x-0 mb-1 flex items-center px-6`}>
                        <div className="w-1/4 h-4 rounded bg-white/5 mr-4"></div>
                        <div className="w-1/4 h-4 rounded bg-white/5 mr-4"></div>
                        <div className="w-1/6 h-4 rounded bg-white/5 mr-4"></div>
                        <div className="w-1/6 h-4 rounded bg-white/5 mr-4"></div>
                        <div className="w-12 h-4 rounded bg-white/5"></div>
                    </div>
                ))}
            </div>
        );
    }

    if (type === 'question') {
        return (
            <div className={`${baseClasses} p-6 mb-4`}>
                <div className="w-3/4 h-6 rounded bg-white/10 mb-6"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="w-full h-12 rounded bg-white/5"></div>
                    <div className="w-full h-12 rounded bg-white/5"></div>
                    <div className="w-full h-12 rounded bg-white/5"></div>
                    <div className="w-full h-12 rounded bg-white/5"></div>
                </div>
            </div>
        );
    }

    return <div className={`${baseClasses} w-full h-32`}></div>;
}
