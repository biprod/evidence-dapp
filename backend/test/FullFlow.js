const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("EvidenceStorage System Test", function () {
    let evidenceStorage;
    let owner;
    let uploader;
    let otherAccount;

    before(async function () {
        [owner, uploader, otherAccount] = await ethers.getSigners();

        // Deploy
        const EvidenceStorage = await ethers.getContractFactory("EvidenceStorage");
        evidenceStorage = await EvidenceStorage.deploy();
        await evidenceStorage.waitForDeployment();
    });

    it("Should allow a user to mint an Evidence NFT (Upload)", async function () {
        const fileHash = ethers.id("test-file-content"); // Simulate SHA-256
        const ipfsHash = "QmTestHash123";

        // Store Evidence
        const tx = await evidenceStorage.connect(uploader).storeEvidence(fileHash, ipfsHash);
        await tx.wait();

        // Verify Event
        await expect(tx)
            .to.emit(evidenceStorage, "EvidenceStored")
            .withArgs(fileHash, uploader.address, (await ethers.provider.getBlock("latest")).timestamp, ipfsHash, 0);
    });

    it("Should verify existing evidence correctly", async function () {
        const fileHash = ethers.id("test-file-content");

        // Call verifyEvidence
        const result = await evidenceStorage.verifyEvidence(fileHash);

        // Result: [valid, uploader, timestamp, ipfsHash, tokenId]
        expect(result[0]).to.be.true; // Valid
        expect(result[1]).to.equal(uploader.address); // Correct Uploader
        expect(result[3]).to.equal("QmTestHash123"); // Correct IPFS CID
        expect(result[4]).to.equal(0); // Correct Token ID
    });

    it("Should return false for non-existent evidence", async function () {
        const fakeHash = ethers.id("fake-file");
        const result = await evidenceStorage.verifyEvidence(fakeHash);

        expect(result[0]).to.be.false;
    });

    it("Should prevent overwriting existing evidence", async function () {
        const fileHash = ethers.id("test-file-content");
        const ipfsHash = "QmNewHashAvoid";

        await expect(
            evidenceStorage.connect(otherAccount).storeEvidence(fileHash, ipfsHash)
        ).to.be.revertedWith("Evidence already exists");
    });

    it("Should verify NFT ownership", async function () {
        // Token 0 should belong to uploader
        const ownerOfToken = await evidenceStorage.ownerOf(0);
        expect(ownerOfToken).to.equal(uploader.address);
    });
});
