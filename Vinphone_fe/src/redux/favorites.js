// redux/slices/counterSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    totalFavorites: 0,
};

const favorites = createSlice({
    name: 'favorites',
    initialState,
    reducers: {
        setTotalFavorites: (state, actions) => {
            state.totalFavorites = actions.payload;
        }
    },
});

export const { setTotalFavorites } = favorites.actions;
export default favorites.reducer;
