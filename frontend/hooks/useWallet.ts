"use client";

import { useState, useEffect } from "react";
import { ethers } from "ethers";

export interface WalletState {
    account: string | null;
    chainId: string | null;
    isConnected: boolean;
    isConnecting: boolean;
    signer: ethers.Signer | null;
    provider: ethers.BrowserProvider | null;
    error: string | null;
    connect: () => Promise<void>;
}

export function useWallet(): WalletState {
    const [account, setAccount] = useState<string | null>(null);
    const [chainId, setChainId] = useState<string | null>(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
    const [signer, setSigner] = useState<ethers.Signer | null>(null);

    useEffect(() => {
        if (typeof window !== "undefined" && window.ethereum) {
            const browserProvider = new ethers.BrowserProvider(window.ethereum);
            setProvider(browserProvider);

            // Check if already connected
            browserProvider.listAccounts().then((accounts) => {
                if (accounts.length > 0) {
                    setAccount(accounts[0].address);
                    browserProvider.getSigner().then(setSigner);
                }
            });

            // Listen for account changes
            window.ethereum.on("accountsChanged", (accounts: string[]) => {
                if (accounts.length > 0) {
                    setAccount(accounts[0]);
                    browserProvider.getSigner().then(setSigner);
                } else {
                    setAccount(null);
                    setSigner(null);
                }
            });

            // Listen for chain changes
            window.ethereum.on("chainChanged", (_chainId: string) => {
                setChainId(_chainId);
                window.location.reload();
            });
        }
    }, []);

    const connect = async () => {
        setIsConnecting(true);
        setError(null);
        try {
            if (!window.ethereum) {
                throw new Error("MetaMask is not installed");
            }

            const accounts = await window.ethereum.request({
                method: "eth_requestAccounts",
            });

            if (accounts.length > 0) {
                setAccount(accounts[0]);
                if (provider) {
                    const _signer = await provider.getSigner();
                    setSigner(_signer);
                }
            }
        } catch (err: any) {
            setError(err.message || "Failed to connect wallet");
        } finally {
            setIsConnecting(false);
        }
    };

    return {
        account,
        chainId,
        isConnected: !!account,
        isConnecting,
        signer,
        provider,
        error,
        connect,
    };
}
