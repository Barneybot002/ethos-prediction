// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title OracleVerifier
 * @dev Minimal oracle signature verification using inline ecrecover
 * Gas optimized - no external libraries (~0.0005 ETH deployment)
 */
contract OracleVerifier {
    
    address public oracle;
    address public owner;
    
    // Replay protection
    mapping(bytes32 => bool) public usedSignatures;
    
    event OracleUpdated(address indexed oldOracle, address indexed newOracle);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }
    
    constructor(address _oracle) {
        oracle = _oracle;
        owner = msg.sender;
    }
    
    /**
     * @dev Verify that data was signed by the oracle
     * @param marketId The market being resolved
     * @param result The outcome (true = YES, false = NO)
     * @param timestamp When the signature was created (for expiry)
     * @param signature The oracle's signature
     */
    function verifyResolution(
        uint256 marketId,
        bool result,
        uint256 timestamp,
        bytes memory signature
    ) external view returns (bool) {
        // Check timestamp is recent (within 1 hour)
        require(block.timestamp <= timestamp + 1 hours, "Signature expired");
        require(block.timestamp >= timestamp, "Signature from future");
        
        // Create message hash
        bytes32 messageHash = keccak256(abi.encodePacked(
            "\x19Ethereum Signed Message:\n32",
            keccak256(abi.encodePacked(marketId, result, timestamp))
        ));
        
        // Recover signer
        address signer = recoverSigner(messageHash, signature);
        
        return signer == oracle;
    }
    
    /**
     * @dev Verify and mark signature as used (for actual resolution calls)
     */
    function verifyAndMarkUsed(
        uint256 marketId,
        bool result,
        uint256 timestamp,
        bytes memory signature
    ) external returns (bool) {
        bytes32 sigHash = keccak256(signature);
        require(!usedSignatures[sigHash], "Signature already used");
        
        // Check timestamp
        require(block.timestamp <= timestamp + 1 hours, "Signature expired");
        require(block.timestamp >= timestamp, "Signature from future");
        
        // Create message hash
        bytes32 messageHash = keccak256(abi.encodePacked(
            "\x19Ethereum Signed Message:\n32",
            keccak256(abi.encodePacked(marketId, result, timestamp))
        ));
        
        // Recover signer
        address signer = recoverSigner(messageHash, signature);
        require(signer == oracle, "Invalid oracle signature");
        
        // Mark as used
        usedSignatures[sigHash] = true;
        
        return true;
    }
    
    /**
     * @dev Recover signer from signature using inline ecrecover
     */
    function recoverSigner(bytes32 messageHash, bytes memory signature) internal pure returns (address) {
        require(signature.length == 65, "Invalid signature length");
        
        bytes32 r;
        bytes32 s;
        uint8 v;
        
        assembly {
            r := mload(add(signature, 32))
            s := mload(add(signature, 64))
            v := byte(0, mload(add(signature, 96)))
        }
        
        if (v < 27) {
            v += 27;
        }
        
        require(v == 27 || v == 28, "Invalid signature v value");
        
        return ecrecover(messageHash, v, r, s);
    }
    
    // ============ Admin ============
    
    function setOracle(address _oracle) external onlyOwner {
        emit OracleUpdated(oracle, _oracle);
        oracle = _oracle;
    }
    
    function transferOwnership(address newOwner) external onlyOwner {
        owner = newOwner;
    }
}
