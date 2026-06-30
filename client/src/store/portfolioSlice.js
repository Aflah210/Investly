import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  holdings: [],
  transactions: [],
  loading: false,
  error: null,
};

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState,
  reducers: {
    fetchPortfolioStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchPortfolioSuccess: (state, action) => {
      state.loading = false;
      state.holdings = action.payload;
    },
    fetchPortfolioFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchTransactionsSuccess: (state, action) => {
      state.transactions = action.payload;
    }
  },
});

export const { 
  fetchPortfolioStart, 
  fetchPortfolioSuccess, 
  fetchPortfolioFailure,
  fetchTransactionsSuccess
} = portfolioSlice.actions;

export default portfolioSlice.reducer;
