// redux/slices/counterSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    carts: [],
    cartsSelect: [],
    cartsByNow: {},
    isChangCart: false,
};

const carts = createSlice({
    name: 'carts',
    initialState,
    reducers: {
        setcarts: (state, actions) => {
            state.carts = actions.payload;
        },
        setcartsSelect: (state, actions) => {
            state.cartsSelect = actions.payload;
        },

        setCartsByNow: (state, actions) => {
            state.cartsByNow = actions.payload;
        },

        setIsChangCart: (state, actions) => {
            state.isChangCart = !state.isChangCart;
        }

    },
});

export const { setcarts, setIsChangCart, setcartsSelect, setCartsByNow } = carts.actions;
export default carts.reducer;
