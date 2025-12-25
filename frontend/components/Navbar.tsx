"use client";

import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";

export default function Navbar() {
    return (
        <nav className="bg-gray-900 border-b border-gray-800 text-white p-4">
            <div className="container mx-auto flex justify-between items-center">
                <Link href="/" className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 text-transparent bg-clip-text">
                    Decentralized Evidence
                </Link>
                <div className="flex gap-6 items-center">
                    <Link href="/upload" className="hover:text-blue-400 transition">
                        Upload Evidence
                    </Link>
                    <Link href="/verify" className="hover:text-blue-400 transition">
                        Verify Evidence
                    </Link>
                    <ConnectButton />
                </div>
            </div>
        </nav>
    );
}
