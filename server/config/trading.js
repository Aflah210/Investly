// Trading configuration module for the virtual investing engine
export const TRADING_CONFIG = {
  // Configurable fees (in percentages or absolute values)
  FEES: {
    // Example: 0.1% brokerage on the total trade value
    BROKERAGE_PERCENTAGE: 0.001,
    // Example: 0.1% Securities Transaction Tax (STT) for equity delivery
    STT_PERCENTAGE: 0.001,
  },
  
  // Starting balance for new users (10 Lakh INR)
  INITIAL_BALANCE: 1000000,
  
  /**
   * Helper function to calculate fees for a given trade amount
   * @param {number} tradeValue - The total value of the trade (price * quantity)
   * @returns {Object} breakdown of fees
   */
  calculateFees: (tradeValue) => {
    const brokerage = tradeValue * TRADING_CONFIG.FEES.BROKERAGE_PERCENTAGE;
    const stt = tradeValue * TRADING_CONFIG.FEES.STT_PERCENTAGE;
    const totalFees = brokerage + stt;
    
    return {
      brokerage,
      stt,
      totalFees
    };
  }
};
