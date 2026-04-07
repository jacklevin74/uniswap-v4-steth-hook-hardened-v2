// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

/**
 * @title MockOracleAggregator for testing
 * @notice Simplified oracle that doesn't require actual sqrtPrice calculations
 */
interface ITestOracle {
    function getSafePrice() external returns (uint256);
    function getChainlinkPrice() external view returns (uint256);
    function getTWAPPrice() external view returns (uint256);
    function setChainlinkPrice(int256 _price) external;
    function setTWAPPrice(uint256 _price) external;
}

contract MockOracleAggregator is ITestOracle {
    int256 public chainlinkPrice = 2000e8;
    uint256 public twapPrice = 2000e8;
    uint256 public chainlinkUpdatedAt = block.timestamp;

    uint256 private constant MAX_DEVIATION = 0.025e18; // 2.5%
    uint256 private constant CHAINLINK_STALENESS_THRESHOLD = 1 hours;

    function setChainlinkPrice(int256 _price) external {
        chainlinkPrice = _price;
        chainlinkUpdatedAt = block.timestamp;
    }

    function setTWAPPrice(uint256 _price) external {
        twapPrice = _price;
    }

    function getChainlinkPrice() public view returns (uint256) {
        require(block.timestamp - chainlinkUpdatedAt < CHAINLINK_STALENESS_THRESHOLD, "Chainlink: Stale feed");
        require(chainlinkPrice > 0, "Chainlink: Invalid price");
        return uint256(chainlinkPrice);
    }

    function getTWAPPrice() public view returns (uint256) {
        require(twapPrice > 0, "TWAP: Invalid price");
        return twapPrice;
    }

    function getSafePrice() external returns (uint256) {
        uint256 cl = getChainlinkPrice();
        uint256 tw = getTWAPPrice();

        // Calculate deviation
        uint256 diff = cl > tw ? cl - tw : tw - cl;
        uint256 deviation = (diff * 1e18) / cl;

        require(deviation <= MAX_DEVIATION, "Deviation too high");

        // Return geometric mean
        return (cl + tw) / 2;
    }
}
