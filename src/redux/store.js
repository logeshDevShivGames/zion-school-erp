import { configureStore, combineReducers } from "@reduxjs/toolkit";
import slice from "./slice";

import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  createTransform,
} from "redux-persist";

import storage from "redux-persist/lib/storage";
import CryptoJS from "crypto-js";

const SECRET_KEY = process.env.NEXT_PUBLIC_REDUX_SECRET_KEY;

const encryptTransform = createTransform(
  (inboundState, key) => {
    if (!inboundState) return inboundState;
    try {
      const stringified = JSON.stringify(inboundState);
      const encrypted = CryptoJS.AES.encrypt(stringified, SECRET_KEY).toString();
      return encrypted;
    } catch (error) {
      console.error("Encryption error:", error);
      return inboundState;
    }
  },
  (outboundState, key) => {
    if (!outboundState) return outboundState;
    try {
      const bytes = CryptoJS.AES.decrypt(outboundState, SECRET_KEY);
      const decrypted = bytes.toString(CryptoJS.enc.Utf8);
      if (!decrypted) return undefined;
      return JSON.parse(decrypted);
    } catch (error) {
      console.error("Decryption error:", error);
      return outboundState;
    }
  }
);

// const isProduction = process.env.NODE_ENV === "production";
const isProduction = false;


const persistConfig = {
  key: "root",
  storage,
  whitelist: ["common"],
  transforms: isProduction ? [encryptTransform] : [],
};

const rootReducer = combineReducers({
  common: slice,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

// import { configureStore, combineReducers } from "@reduxjs/toolkit";
// import slice from "./slice";

// // Combine all your reducers here (if you have more than one)
// const rootReducer = combineReducers({
//   common: slice,  // Assuming 'slice' is your reducer
// });

// // Configure the Redux store
// export const store = configureStore({
//   reducer: rootReducer,  // Passing the root reducer here
//   middleware: (getDefaultMiddleware) =>
//     getDefaultMiddleware({
//       serializableCheck: {
//         ignoredActions: ["FLUSH", "REHYDRATE", "PAUSE", "PERSIST", "PURGE", "REGISTER"],
//       },
//     }),  // Middleware setup (default includes redux-thunk)
// });

// // Export store for usage in your app
// export default store;
