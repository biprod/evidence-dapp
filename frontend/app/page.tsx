import Link from "next/link";
import { Shield, FileCheck, CheckCircle, Lock } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-12">
      <div className="text-center max-w-3xl space-y-6">
        <h1 className="text-5xl font-extrabold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 text-transparent bg-clip-text leading-tight">
          Immutable Proof of Existence
        </h1>
        <p className="text-xl text-gray-300">
          Securely timestamp and verify your documents on the Ethereum blockchain without uploading the actual files.
          Trustless, decentralized, and permanent.
        </p>
        <div className="flex gap-4 justify-center pt-4">
          <Link
            href="/upload"
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold text-lg transition shadow-lg shadow-blue-900/20"
          >
            Start Uploading
          </Link>
          <Link
            href="/verify"
            className="px-8 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-xl font-bold text-lg transition"
          >
            Verify Document
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 w-full max-w-6xl">
        <FeatureCard
          icon={<Shield className="w-12 h-12 text-blue-400" />}
          title="Cryptographic Security"
          description="We only store the SHA-256 hash of your file. Your actual data never leaves your device."
        />
        <FeatureCard
          icon={<Lock className="w-12 h-12 text-purple-400" />}
          title="Blockchain Timestamp"
          description="The moment you upload, the blockchain records an immutable timestamp and your wallet address."
        />
        <FeatureCard
          icon={<CheckCircle className="w-12 h-12 text-green-400" />}
          title="Instant Verification"
          description="Anyone with the original file can instantly verify its authenticity and original uploader."
        />
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 max-w-4xl w-full">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <FileCheck className="w-6 h-6 text-blue-400" />
          How it Works
        </h2>
        <div className="space-y-4 text-gray-400">
          <p>
            1. <strong className="text-white">Hash Generation:</strong> Your browser calculates a unique fingerprint (hash) of your file.
          </p>
          <p>
            2. <strong className="text-white">Smart Contract:</strong> You sign a transaction to send this hash to our smart contract.
          </p>
          <p>
            3. <strong className="text-white">Validation:</strong> The contract stores the hash, your address, and the block timestamp.
          </p>
          <p>
            4. <strong className="text-white">Verification:</strong> Future users can hash the same file and check if it matches the blockchain record.
          </p>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800 hover:border-gray-700 transition">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}
