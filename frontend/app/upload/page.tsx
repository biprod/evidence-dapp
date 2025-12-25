"use client";

import { useState } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { calculateFileHash } from "../../utils/hashUtils";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../../utils/contractConfig";
import { UploadCloud, File, Check, Loader2, AlertCircle } from "lucide-react";
import axios from "axios";

export default function UploadPage() {
    const { isConnected } = useAccount();
    const { data: hash, writeContract, error: writeError, isPending } = useWriteContract();

    const [file, setFile] = useState<File | null>(null);
    const [fileHash, setFileHash] = useState<string | null>(null);
    const [status, setStatus] = useState<"idle" | "hashing" | "uploading_ipfs" | "uploading_chain" | "success" | "error">("idle");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
        hash,
    });

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            setFile(selectedFile);
            setErrorMessage(null);
            setStatus("hashing");

            try {
                const generatedHash = await calculateFileHash(selectedFile);
                setFileHash(generatedHash);
                setStatus("idle");
            } catch (err) {
                setStatus("error");
                setErrorMessage("Failed to generate hash");
            }
        }
    };

    const uploadToIPFS = async (fileToUpload: File): Promise<string> => {
        // In a real app, you would use axios to upload to Pinata/Web3.Storage here.
        // For this demo, since we don't have API keys, we'll simulate a delayed upload 
        // and return a placeholder CID.

        // Example Real Code:
        // const formData = new FormData();
        // formData.append("file", fileToUpload);
        // const res = await axios.post("https://api.pinata.cloud/pinning/pinFileToIPFS", formData, { headers: ... });
        // return res.data.IpfsHash;

        await new Promise(resolve => setTimeout(resolve, 1500));
        return "QmX5g7... (Simulated IPFS CID)";
    };

    const handleUpload = async () => {
        if (!file || !fileHash) return;

        setErrorMessage(null);

        try {
            // 1. Upload to IPFS
            setStatus("uploading_ipfs");
            const ipfsCid = await uploadToIPFS(file);

            // 2. Write to Chain
            setStatus("uploading_chain");
            writeContract({
                address: CONTRACT_ADDRESS as `0x${string}`,
                abi: CONTRACT_ABI,
                functionName: "storeEvidence",
                args: [fileHash, ipfsCid],
            });

            // Note: The hook 'useWaitForTransactionReceipt' will handle the success state when 'hash' changes.

        } catch (err: any) {
            console.error(err);
            setStatus("error");
            setErrorMessage("Failed to start process.");
        }
    };

    // Effect to handle success state from wagmi hooks
    if (isConfirmed && status !== "success") {
        setStatus("success");
    }

    // Handle write errors
    if (writeError && status !== "error") {
        setStatus("error");
        setErrorMessage(writeError.message.includes("Evidence already exists")
            ? "Evidence already exists on-chain."
            : "Transaction rejected or failed.");
    }

    return (
        <div className="max-w-2xl mx-auto py-8 space-y-8">
            <div className="text-center space-y-4">
                <h1 className="text-3xl font-bold">Upload Evidence (NFT)</h1>
                <p className="text-gray-400">Generate a hash, pin to IPFS, and mint an Evidence NFT.</p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 space-y-6">
                {/* File Input */}
                <div className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center hover:border-blue-500 transition cursor-pointer relative">
                    <input
                        type="file"
                        onChange={handleFileChange}
                        disabled={status !== "idle" && status !== "error" && status !== "success"} // Lock during process
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                    />
                    <div className="flex flex-col items-center gap-4">
                        <UploadCloud className="w-12 h-12 text-gray-500" />
                        <div>
                            <p className="font-medium text-lg">Click to select or drag and drop</p>
                            <p className="text-sm text-gray-500">Any file type (PDF, JPG, PNG, DOC)</p>
                        </div>
                    </div>
                </div>

                {/* Selected File & Hash */}
                {file && (
                    <div className="bg-gray-800/50 rounded-xl p-4 space-y-3">
                        <div className="flex items-center gap-3">
                            <File className="text-blue-400 w-5 h-5" />
                            <span className="font-medium truncate">{file.name}</span>
                            <span className="text-sm text-gray-400 ml-auto">{(file.size / 1024).toFixed(2)} KB</span>
                        </div>
                        {fileHash ? (
                            <div className="text-xs font-mono bg-black/30 p-2 rounded text-gray-400 break-all">
                                Hash: {fileHash}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 text-sm text-yellow-500">
                                <Loader2 className="w-4 h-4 animate-spin" /> Generating Hash...
                            </div>
                        )}
                    </div>
                )}

                {/* Actions */}
                {isConnected ? (
                    <button
                        onClick={handleUpload}
                        disabled={!file || !fileHash || (status !== "idle" && status !== "error")}
                        className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition ${status === "success"
                                ? "bg-green-600 cursor-default"
                                : "bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            }`}
                    >
                        {status === "uploading_ipfs" ? (
                            <> <Loader2 className="w-5 h-5 animate-spin" /> Uploading to IPFS... </>
                        ) : isPending ? (
                            <> <Loader2 className="w-5 h-5 animate-spin" /> Confirm in Wallet... </>
                        ) : isConfirming || status === "uploading_chain" ? (
                            <> <Loader2 className="w-5 h-5 animate-spin" /> Minting NFT... </>
                        ) : status === "success" ? (
                            <> <Check className="w-5 h-5" /> Evidence Minted! </>
                        ) : (
                            "Mint Evidence NFT"
                        )}
                    </button>
                ) : (
                    <div className="w-full py-4 text-center text-gray-400 bg-gray-900 rounded-xl border border-dashed border-gray-700">
                        Connect your wallet to start
                    </div>
                )}

                {/* Feedback */}
                {status === "success" && (
                    <div className="bg-green-900/20 border border-green-800 rounded-lg p-4 text-green-400 text-center">
                        <p>Success! Your evidence is now an NFT.</p>
                        {hash && <p className="text-xs break-all mt-1 opacity-70">Tx: {hash}</p>}
                    </div>
                )}

                {errorMessage && (
                    <div className="bg-red-900/20 border border-red-800 rounded-lg p-4 text-red-400 flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <p>{errorMessage}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
