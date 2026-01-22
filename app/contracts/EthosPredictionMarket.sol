// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./EthosTestToken.sol";

/**
 * @title EthosPredictionMarket
 * @dev Single contract for all prediction markets (no factory = saves gas)
 * Gas optimized for Base Sepolia testnet (~0.003 ETH deployment)
 */
contract EthosPredictionMarket {
    
    // Prediction types
    enum PredictionType {
        SCORE_THRESHOLD,    // Will score hit X?
        SCORE_CHANGE,       // Will score change by X?
        REVIEW_VOTES,       // Will review get >X votes?
        VOUCH_COUNT,        // Will user get X vouches?
        SLASH_EVENT         // Will user get slashed?
    }
    
    struct Market {
        string targetUserkey;       // Ethos userkey (e.g., "service:x.com:username:vitalik")
        PredictionType predictionType;
        string predictionText;      // Human readable prediction
        int256 threshold;           // Target value (can be negative for score drops)
        uint256 deadline;           // Resolution deadline
        uint256 yesPool;            // Total YES bets
        uint256 noPool;             // Total NO bets
        bool resolved;
        bool result;                // true = YES won, false = NO won
        address creator;
        uint256 createdAt;
    }
    
    struct Bet {
        uint256 amount;
        bool isYes;
        bool claimed;
    }
    
    // State
    EthosTestToken public token;
    address public oracle;
    address public owner;
    
    uint256 public marketCount;
    mapping(uint256 => Market) public markets;
    mapping(uint256 => mapping(address => Bet)) public bets;
    mapping(uint256 => address[]) public marketBettors;
    
    // Events
    event MarketCreated(uint256 indexed marketId, string targetUserkey, PredictionType predictionType, string predictionText, uint256 deadline);
    event BetPlaced(uint256 indexed marketId, address indexed bettor, bool isYes, uint256 amount);
    event MarketResolved(uint256 indexed marketId, bool result);
    event RewardClaimed(uint256 indexed marketId, address indexed bettor, uint256 amount);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }
    
    modifier onlyOracle() {
        require(msg.sender == oracle, "Not oracle");
        _;
    }
    
    constructor(address _token, address _oracle) {
        token = EthosTestToken(_token);
        oracle = _oracle;
        owner = msg.sender;
    }
    
    // ============ Market Creation ============
    
    function createMarket(
        string calldata targetUserkey,
        PredictionType predictionType,
        string calldata predictionText,
        int256 threshold,
        uint256 deadline
    ) external returns (uint256 marketId) {
        require(deadline > block.timestamp, "Deadline must be future");
        require(bytes(targetUserkey).length > 0, "Invalid userkey");
        
        marketId = marketCount++;
        
        markets[marketId] = Market({
            targetUserkey: targetUserkey,
            predictionType: predictionType,
            predictionText: predictionText,
            threshold: threshold,
            deadline: deadline,
            yesPool: 0,
            noPool: 0,
            resolved: false,
            result: false,
            creator: msg.sender,
            createdAt: block.timestamp
        });
        
        emit MarketCreated(marketId, targetUserkey, predictionType, predictionText, deadline);
    }
    
    // ============ Betting ============
    
    function bet(uint256 marketId, bool isYes, uint256 amount) external {
        Market storage market = markets[marketId];
        require(!market.resolved, "Market resolved");
        require(block.timestamp < market.deadline, "Betting closed");
        require(amount > 0, "Amount must be > 0");
        require(bets[marketId][msg.sender].amount == 0, "Already bet");
        
        // Transfer tokens
        require(token.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        
        // Record bet
        bets[marketId][msg.sender] = Bet({
            amount: amount,
            isYes: isYes,
            claimed: false
        });
        marketBettors[marketId].push(msg.sender);
        
        // Update pool
        if (isYes) {
            market.yesPool += amount;
        } else {
            market.noPool += amount;
        }
        
        emit BetPlaced(marketId, msg.sender, isYes, amount);
    }
    
    // ============ Resolution (Oracle Only) ============
    
    function resolve(uint256 marketId, bool result) external onlyOracle {
        Market storage market = markets[marketId];
        require(!market.resolved, "Already resolved");
        require(block.timestamp >= market.deadline, "Too early");
        
        market.resolved = true;
        market.result = result;
        
        emit MarketResolved(marketId, result);
    }
    
    // ============ Claiming Rewards ============
    
    function claim(uint256 marketId) external {
        Market storage market = markets[marketId];
        require(market.resolved, "Not resolved");
        
        Bet storage userBet = bets[marketId][msg.sender];
        require(userBet.amount > 0, "No bet");
        require(!userBet.claimed, "Already claimed");
        
        userBet.claimed = true;
        
        // Check if user won
        if (userBet.isYes == market.result) {
            // Calculate proportional reward
            uint256 totalPool = market.yesPool + market.noPool;
            uint256 winningPool = market.result ? market.yesPool : market.noPool;
            
            // Reward = (userBet / winningPool) * totalPool
            uint256 reward = (userBet.amount * totalPool) / winningPool;
            
            require(token.transfer(msg.sender, reward), "Transfer failed");
            emit RewardClaimed(marketId, msg.sender, reward);
        }
        // Losers get nothing, their tokens stay in the pool for winners
    }
    
    // ============ View Functions ============
    
    function getMarket(uint256 marketId) external view returns (
        string memory targetUserkey,
        PredictionType predictionType,
        string memory predictionText,
        int256 threshold,
        uint256 deadline,
        uint256 yesPool,
        uint256 noPool,
        bool resolved,
        bool result
    ) {
        Market storage m = markets[marketId];
        return (
            m.targetUserkey,
            m.predictionType,
            m.predictionText,
            m.threshold,
            m.deadline,
            m.yesPool,
            m.noPool,
            m.resolved,
            m.result
        );
    }
    
    function getUserBet(uint256 marketId, address user) external view returns (
        uint256 amount,
        bool isYes,
        bool claimed
    ) {
        Bet storage b = bets[marketId][user];
        return (b.amount, b.isYes, b.claimed);
    }
    
    function getMarketBettorCount(uint256 marketId) external view returns (uint256) {
        return marketBettors[marketId].length;
    }
    
    // ============ Admin ============
    
    function setOracle(address _oracle) external onlyOwner {
        oracle = _oracle;
    }
}
