// redux/slices/counterSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    filterValues: {
        brand: "",
        page: 1,
        sort: "newest",
        search: "",
        category: "",
        pageSize: 10,
        priceRange: [0, 50000000],
        priceCategories: [],
        attributes: {}
    },
};

const filterProduct = createSlice({
    name: 'filterProduct',
    initialState,
    reducers: {
        setFilterValues: (state, actions) => {
            state.filterValues = { ...state.filterValues, ...actions.payload };
            console.log("state.filterValues", state.filterValues);
        },
    },
});

export const { setFilterValues } = filterProduct.actions;
export default filterProduct.reducer;
