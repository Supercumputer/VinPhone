// redux/slices/counterSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    banners: {},
};

const banner = createSlice({
    name: 'banner',
    initialState,
    reducers: {
        setbanner: (state, actions) => {

            let objposition = {}

            actions.payload.forEach(element => {
                if (!objposition[element.position]) {
                    objposition[element.position] = []
                }

                objposition[element.position].push(element)
            });

            state.banners = objposition;
        },

    },
});

export const { setbanner } = banner.actions;
export default banner.reducer;
