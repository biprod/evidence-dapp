"use client";

import { useState } from "react";
import { useReadContract, useEnsName } from "wagmi";
import { calculateFileHash } from "../../utils/hashUtils";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../../utils/contractConfig";
import { Search, FileSearch, CheckCircle, XCircle, Clock, User, Loader2, Database, Key } from "lucide-react";

export default function VerifyPage() {
    const [inputMode, setInputMode] = useState<"file" | "hash">("file");
    const [hashInput, setHashInput] = useState("");
    // We track the 'active' hash we want to fetch data for separately from the input
    const [targetHash, setTargetHash] = useState<string | "">("");
    const [errorInput, setErrorInput] = useState<string | null>(null);

    // Wagmi Hook: Read Contract
    // verifyEvidence returns: (bool valid, address uploader, uint256 timestamp, string ipfsHash, uint256 tokenId)
    const { data, isError, isLoading, isFetched } = useReadContract({
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: CONTRACT_ABI,
        functionName: "verifyEvidence",
        args: targetHash ? [targetHash] : undefined,
        query: {
            enabled: !!targetHash, // Only run query if we have a target hash
        }
    });

    // Extract data from the array returned by Solidity (Struct destructuring happens via array index in viem/wagmi typically)
    const exists = data ? (data as any)[0] : false;
    const uploaderAddress = data ? (data as any)[1] : undefined;
    const timestamp = data ? (data as any)[2] : undefined;
    const ipfsHash = data ? (data as any)[3] : "";
    const tokenId = data ? (data as any)[4] : undefined;

    // Wagmi Hook: ENS Name Resolution
    const { data: ensName } = useEnsName({
        address: uploaderAddress,
        chainId: 1, // Look up on Mainnet (even if we are on local, this is how ENS works)
        query: {
            enabled: !!uploaderAddress,
        }
    });

    const handleVerify = async (hashToVerify: string) => {
        setErrorInput(null);
        setTargetHash(hashToVerify);
    };

    const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            try {
                const hash = await calculateFileHash(e.target.files[0]);
                setHashInput(hash);
                handleVerify(hash);
            } catch (err) {
                setErrorInput("Failed to hash file");
            }
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-8 space-y-8">
            <div className="text-center space-y-4">
                <h1 className="text-3xl font-bold">Verify Evidence</h1>
                <p className="text-gray-400">Check blockchain records, NFT details, and IPFS links.</p>
            </div>

            {/* Tabs */}
            <div className="flex justify-center gap-4 bg-gray-900 p-1 rounded-xl w-fit mx-auto border border-gray-800">
                <button
                    onClick={() => { setInputMode("file"); setTargetHash(""); setHashInput(""); }}
                    className={`px-6 py-2 rounded-lg font-medium transition ${inputMode === "file" ? "bg-gray-700 text-white" : "text-gray-400 hover:text-white"
                        }`}
                >
                    Check File
                </button>
                <button
                    onClick={() => { setInputMode("hash"); setTargetHash(""); setHashInput(""); }}
                    className={`px-6 py-2 rounded-lg font-medium transition ${inputMode === "hash" ? "bg-gray-700 text-white" : "text-gray-400 hover:text-white"
                        }`}
                >
                    Search by Hash
                </button>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 space-y-6">
                {inputMode === "file" ? (
                    <div className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center hover:border-blue-500 transition cursor-pointer relative">
                        <input
                            type="file"
                            onChange={onFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="flex flex-col items-center gap-4">
                            <FileSearch className="w-12 h-12 text-gray-500" />
                            <div>
                                <p className="font-medium text-lg">Click to verify a file</p>
                                <p className="text-sm text-gray-500">We will calculate the hash locally</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="0x..."
                            value={hashInput}
                            onChange={(e) => setHashInput(e.target.value)}
                            className="flex-grow bg-gray-950 border border-gray-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                        />
                        <button
                            onClick={() => handleVerify(hashInput)}
                            disabled={isLoading || !hashInput}
                            className="bg-blue-600 hover:bg-blue-700 px-6 rounded-lg font-bold disabled:opacity-50"
                        >
                            {isLoading ? <Loader2 className="animate-spin" /> : <Search />}
                        </button>
                    </div>
                )}

                {/* Loading State */}
                {isLoading && (
                    <div className="text-center py-8 text-blue-400 animate-pulse">
                        Looking up evidence on-chain...
                    </div>
                )}

                {/* Results */}
                {isFetched && !isLoading && (
                    <div className={`rounded-xl p-6 border ${exists ? "bg-green-900/10 border-green-800" : "bg-red-900/10 border-red-800"}`}>
                        <div className="flex items-start gap-4">
                            {exists ? (
                                <CheckCircle className="w-8 h-8 text-green-500 flex-shrink-0" />
                            ) : (
                                <XCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
                            )}
                            <div className="space-y-4 w-full">
                                <h3 className="text-xl font-bold">
                                    {exists ? "Valid Evidence Found" : "No Evidence Found"}
                                </h3>
                                {exists && (
                                    <div className="space-y-3 text-sm text-gray-300 mt-2">

                                        {/* Timestamp */}
                                        <div className="flex items-center gap-2 p-2 bg-black/20 rounded">
                                            <Clock className="w-4 h-4 text-purple-400" />
                                            <span>Timestamp: <span className="text-white font-medium">{new Date(Number(timestamp) * 1000).toLocaleString()}</span></span>
                                        </div>

                                        {/* Uploader (ENS aware) */}
                                        <div className="flex items-center gap-2 p-2 bg-black/20 rounded">
                                            <User className="w-4 h-4 text-blue-400" />
                                            <span>Uploaded by: <span className="font-mono text-white text-xs break-all font-medium">
                                                {ensName ? (
                                                    <span className="text-blue-300">{ensName} ({uploaderAddress?.slice(0, 6)}...)</span>
                                                ) : (
                                                    uploaderAddress
                                                )}
                                            </span></span>
                                        </div>

                                        {/* NFT Details */}
                                        <div className="flex items-center gap-2 p-2 bg-black/20 rounded">
                                            <Key className="w-4 h-4 text-yellow-500" />
                                            <span>NFT Token ID: <span className="text-white font-medium">#{tokenId?.toString()}</span></span>
                                        </div>

                                        {/* IPFS Link */}
                                        {ipfsHash && (
                                            <div className="flex items-center gap-2 p-2 bg-black/20 rounded">
                                                <Database className="w-4 h-4 text-pink-400" />
                                                <span>Storage: <a href={`https://ipfs.io/ipfs/${ipfsHash}`} target="_blank" className="underline text-blue-400 hover:text-blue-300">View on IPFS</a></span>
                                            </div>
                                        )}

                                    </div>
                                )}
                                {!exists && (
                                    <p className="text-gray-400">
                                        This file hash has not been recorded on the smart contract.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {errorInput && (
                    <div className="text-center text-red-400 text-sm">
                        {errorInput}
                    </div>
                )}
            </div>
        </div>
    );
}
