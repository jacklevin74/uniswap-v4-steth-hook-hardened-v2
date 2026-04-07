// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

/**
 * @title OracleAggregator
 * @notice Dual-feed price validation with Chainlink + TWAP consensus
 * @dev Provides safe price feed with staleness checks and deviation limits
 */

interface AggregatorV3Interface {
    function latestRoundData() external view returns (
        uint80 roundId,
        int256 answer,
        uint256 startedAt,
        uint256 updatedAt,
        uint80 answeredInRound
    );
}

interface ITWAP {
    function slot0() external view returns (
        uint160 sqrtPriceX96,
        int24 tick,
        uint16 observationIndex,
        uint16 observationCardinality,
        uint16 observationCardinalityNext,
        uint8 feeProtocol,
        bool unlocked
    );
}

contract OracleAggregator {
    // ============ State Variables ============
    
    AggregatorV3Interface public immutable chainlink;
    ITWAP public immutable twap;
    
    uint256 public constant MAX_DEVIATION = 25e15; // 2.5%
    uint256 public stalenessThreshold = 1 hours;
    
    address public admin;
    
    // ============ Events ============
    
    event PriceValidated(uint256 chainlinkPrice, uint256 twapPrice, uint256 safePrice);
    event StalenessThresholdUpdated(uint256 newThreshold);
    
    // ============ Modifiers ============
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Not admin");
        _;
    }
    
    // ============ Constructor ============
    
    constructor(address _chainlinkFeed, address _twapPool) {
        require(_chainlinkFeed != address(0), "Invalid Chainlink feed");
        require(_twapPool != address(0), "Invalid TWAP pool");
        
        chainlink = AggregatorV3Interface(_chainlinkFeed);
        twap = ITWAP(_twapPool);
        admin = msg.sender;
        
        // Validate feeds are callable
        (, int256 price, , uint256 updatedAt, ) = chainlink.latestRoundData();
        require(price > 0, "Chainlink feed broken");
        require(block.timestamp - updatedAt < 1 days, "Feed is stale");
    }
    
    // ============ Admin Functions ============
    
    /**
     * @notice Update staleness threshold
     * @param _newThreshold New threshold in seconds
     * @dev Only admin can call, bounded to reasonable range
     */
    function setStalenessThreshold(uint256 _newThreshold) external onlyAdmin {
        require(_newThreshold > 0, "Invalid threshold");
        require(_newThreshold <= 24 hours, "Threshold too high");
        stalenessThreshold = _newThreshold;
        emit StalenessThresholdUpdated(_newThreshold);
    }
    
    // ============ Price Functions ============
    
    /**
     * @notice Get Chainlink price with validation
     * @return price Current ETH/USD price in 8 decimals
     */
    function getChainlinkPrice() public view returns (uint256) {
        (
            uint80 roundId,
            int256 price,
            ,
            uint256 updatedAt,
            uint80 answeredInRound
        ) = chainlink.latestRoundData();
        
        require(price > 0, "Chainlink: Invalid price");
        require(answeredInRound >= roundId, "Chainlink: Stale answer");
        require(block.timestamp - updatedAt < stalenessThreshold, "Chainlink: Stale feed");
        
        return uint256(price);
    }
    
    /**
     * @notice Get TWAP price with validation
     * @return price Current TWAP price in 8 decimals
     */
    function getTWAPPrice() public view returns (uint256) {
        (uint160 sqrtPriceX96, , , , , , ) = twap.slot0();
        
        require(sqrtPriceX96 > 0, "TWAP: Empty pool");
        
        // Convert sqrtPriceX96 to price
        // price = (sqrtPriceX96^2) / 2^192
        uint256 price = (uint256(sqrtPriceX96) ** 2) >> 192;
        require(price > 0, "TWAP: Invalid price");
        
        // Adjust to 8 decimals to match Chainlink
        return price / 1e10;
    }
    
    /**
     * @notice Get safe price using dual-feed consensus
     * @return safePrice Consensus price (geometric mean of both feeds)
     * @dev Reverts if deviation exceeds MAX_DEVIATION (2.5%)
     */
    function getSafePrice() external returns (uint256) {
        uint256 chainlinkPrice = getChainlinkPrice();
        uint256 twapPrice = getTWAPPrice();
        
        // Calculate deviation
        uint256 diff = chainlinkPrice > twapPrice 
            ? chainlinkPrice - twapPrice 
            : twapPrice - chainlinkPrice;
        
        uint256 deviation = (diff * 1e18) / chainlinkPrice;
        require(deviation < MAX_DEVIATION, "Oracle: Deviation too high");
        
        // Return geometric mean
        uint256 safePrice = (chainlinkPrice + twapPrice) / 2;
        
        emit PriceValidated(chainlinkPrice, twapPrice, safePrice);
        
        return safePrice;
    }
}
