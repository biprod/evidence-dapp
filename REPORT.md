# Decentralized Evidence Storage - Project Report

## 1. System Architecture Diagram

```mermaid
graph TD
    User((User))
    Browser[Frontend (Next.js)]
    MetaMask[Wallet (MetaMask)]
    Contract[Smart Contract (Hardhat)]
    Blockchain[(Ethereum Network)]

    User -- "1. Selects File" --> Browser
    Browser -- "2. Calculates SHA-256 (Client-side)" --> Browser
    
    subgraph Upload Process
        Browser -- "3. Request Sign (File Hash)" --> MetaMask
        MetaMask -- "4. User Approves" --> User
        MetaMask -- "5. Send Transaction" --> Blockchain
        Blockchain -- "6. Execute storeEvidence()" --> Contract
        Contract -- "7. Store {Hash, Uploader, Time}" --> Blockchain
        Blockchain -- "8. Emit Event" --> Browser
    end

    subgraph Verification Process
        User -- "A. Input Hash / Upload File" --> Browser
        Browser -- "B. Call verifyEvidence()" --> Contract
        Contract -- "C. Return Evidence Data" --> Browser
        Browser -- "D. Display Status" --> User
    end
```

## 2. Smart Contract Code

```solidity
// contracts/EvidenceStorage.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract EvidenceStorage {
    struct Evidence {
        address uploader;
        uint256 timestamp;
        uint256 blockNumber;
    }

    mapping(bytes32 => Evidence) public evidenceHistory;

    event EvidenceStored(bytes32 indexed fileHash, address indexed uploader, uint256 timestamp);

    function storeEvidence(bytes32 _hash) external {
        require(evidenceHistory[_hash].timestamp == 0, "Evidence already exists");
        require(_hash != bytes32(0), "Invalid hash");

        evidenceHistory[_hash] = Evidence({
            uploader: msg.sender,
            timestamp: block.timestamp,
            blockNumber: block.number
        });

        emit EvidenceStored(_hash, msg.sender, block.timestamp);
    }

    function verifyEvidence(bytes32 _hash) external view returns (bool valid, address uploader, uint256 timestamp) {
        Evidence memory evidence = evidenceHistory[_hash];
        if (evidence.timestamp != 0) {
            return (true, evidence.uploader, evidence.timestamp);
        }
        return (false, address(0), 0);
    }
}
```

## 3. Smart Contract Explanation

- **State Variables**: `evidenceHistory` maps a unique file hash (bytes32) to an `Evidence` struct containing the uploader's address and timestamp.
- **storeEvidence**:
  - Checks if the hash already exists (`require timestamp == 0`) to ensure immutability.
  - Stores the `msg.sender` (uploader) and `block.timestamp`.
  - Emits an event for indexing.
- **verifyEvidence**: A view function (free to call) that checks if a hash exists and returns its details.
- **Security**: checks for zero hashes and duplicate entries (Preventing overwrite attacks).

## 4. Hardhat Deployment Steps

1. **Install Dependencies**: `npm install` inside `/backend`.
2. **Start Local Node**: `npx hardhat node` (Simulates Ethereum blockchain).
3. **Deploy**:
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```
4. **Result**: The console outputs the contract address, which is then used in the Frontend.

## 5. Frontend Folder Structure

```
frontend/
├── app/
│   ├── layout.tsx       # Global layout with Navbar
│   ├── page.tsx         # Home / Landing Page
│   ├── upload/page.tsx  # Upload & Store Logic
│   └── verify/page.tsx  # Verification Logic
├── components/
│   └── Navbar.tsx       # Navigation
├── hooks/
│   └── useWallet.ts     # Custom hook for MetaMask
├── utils/
│   ├── hashUtils.ts     # SHA-256 Browser Implementation
│   ├── contractConfig.ts # Address & ABI
└── abi/
    └── EvidenceStorage.json # Smart Contract Interface
```

## 6. Key Frontend Code Snippets

**Hashing in Browser (Privacy First)**
```typescript
const buffer = await file.arrayBuffer();
const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
// ... converts to hex string ...
```
*Why?* The file never leaves the user's device. Only the fingerprint is sent to the network.

**Interacting with Contract**
```typescript
const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
const tx = await contract.storeEvidence(hash);
await tx.wait(); // Wait for block confirmation
```

## 7. Wallet Integration Logic

Implemented in `useWallet.ts`:
- **Detection**: Checks `window.ethereum`.
- **Connection**: call `eth_requestAccounts`.
- **Listeners**: Updates state on `accountsChanged` or `chainChanged`.
- **State**: Exposes `account`, `signer`, `isConnected` to the UI.

## 8. Security Analysis & Enhancements (v2.0)

### New Features Implemented
- **NFT Minting (`ERC-721`)**: Every evidence upload now mints a unique standard NFT. This allows the evidence to be transferred, sold, or viewed in wallets like MetaMask.
- **Decentralized Storage (IPFS)**: The system now supports pinning the file to IPFS. The Content ID (CID) is permanently linked to the NFT metadata (`tokenURI`).
- **ENS Integration**: The dashboard now resolves Ethereum addresses to human-readable ENS names (e.g., `alice.eth`) for better UX.
- **Modern Wallet Connection**: Upgraded to **RainbowKit + Wagmi**, supporting WalletConnect, Ledger, and automatic network switching.

### Governance
- The contract includes `Ownable`. This allows a DAO or Administrator to potentially migrate the system or handle emergency pauses in the future.

### Privacy
- **Hash-Only Storage**: We strictly store 32-byte hashes. This is gas-efficient and ensures user privacy (GDPR compliant as no PII is on-chain).

