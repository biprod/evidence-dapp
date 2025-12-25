// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title EvidenceStorage
 * @dev Stores file hashes, IPFS CIDs, and mints an NFT for each valid upload.
 */
contract EvidenceStorage is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    struct Evidence {
        address uploader;
        uint256 timestamp;
        string ipfsHash;
        uint256 tokenId;
    }

    // Map file hash (SHA-256) to Evidence
    mapping(bytes32 => Evidence) public evidenceHistory;

    event EvidenceStored(bytes32 indexed fileHash, address indexed uploader, uint256 timestamp, string ipfsHash, uint256 tokenId);

    constructor() ERC721("EvidenceNFT", "EVID") Ownable(msg.sender) {}

    /**
     * @dev Stores evidence, mints an NFT, and links it to IPFS content.
     */
    function storeEvidence(bytes32 _hash, string memory _ipfsHash) external {
        require(evidenceHistory[_hash].timestamp == 0, "Evidence already exists");
        require(_hash != bytes32(0), "Invalid hash");

        uint256 tokenId = _nextTokenId++;
        
        // Mint NFT to uploader
        _safeMint(msg.sender, tokenId);
        
        // Set Token URI to the IPFS path (metadata)
        string memory uri = string(abi.encodePacked("ipfs://", _ipfsHash));
        _setTokenURI(tokenId, uri);

        evidenceHistory[_hash] = Evidence({
            uploader: msg.sender,
            timestamp: block.timestamp,
            ipfsHash: _ipfsHash,
            tokenId: tokenId
        });

        emit EvidenceStored(_hash, msg.sender, block.timestamp, _ipfsHash, tokenId);
    }

    function verifyEvidence(bytes32 _hash) external view returns (bool valid, address uploader, uint256 timestamp, string memory ipfsHash, uint256 tokenId) {
        Evidence memory evidence = evidenceHistory[_hash];
        if (evidence.timestamp != 0) {
            return (true, evidence.uploader, evidence.timestamp, evidence.ipfsHash, evidence.tokenId);
        }
        return (false, address(0), 0, "", 0);
    }
}
