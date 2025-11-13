// // redux/store.js
// import { configureStore } from '@reduxjs/toolkit';
// import banner from './banner';
// import filterProduct from './filterProduct';
// import carts from './carts';
// import auth from './auth';

// const store = configureStore({
//     reducer: {
//         banner,
//         filterProduct,
//         carts,
//         auth
//     },
// });

// export default store; 

import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage"; // Lưu vào localStorage
import banner from "./banner";
import filterProduct from "./filterProduct";
import carts from "./carts";
import auth from "./auth";
import favorites from "./favorites";
import setting from "./setting";

// Cấu hình Persist
const persistConfig = {
    key: "root", // Key để lưu vào localStorage
    storage, // Lưu vào localStorage
    whitelist: ["carts"], // Chỉ lưu giỏ hàng, không lưu auth vì lý do bảo mật
};

// Gộp reducers
const rootReducer = combineReducers({
    banner,
    filterProduct,
    carts,
    auth,
    favorites,
    setting
});

// Áp dụng persistReducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Tạo Store với Redux Toolkit
export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false, // Tránh lỗi khi dùng Redux Persist
        }),
});

// Persistor để dùng trong App.js
export const persistor = persistStore(store);
