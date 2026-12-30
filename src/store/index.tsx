import { configureStore, combineReducers } from "@reduxjs/toolkit";
import axios from 'axios';
import storage from 'redux-persist/lib/storage'; // uses localStorage under the hood
import { persistStore, persistReducer } from 'redux-persist';

import authReducer, { UserState } from '../pages/SignIn/reducer';
import videoReducer from '../pages/video/reducer';

export interface StreamCraftState {
    authReducer: UserState;
    videoReducer: {
		currentVideo: any,
		loading: boolean,
		error: boolean
	};
}

const rootReducer = combineReducers({
    authReducer,
    videoReducer 
});

const persistConfig = {
    key: 'root',
    storage, 
    whitelist: ['authReducer'] 
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({ 
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE', 'persist/PAUSE', 'persist/PERSIST', 'persist/PURGE', 'persist/REGISTER'],
            },
        }),
});

export const persistor = persistStore(store);

// Profile reads need a token. Attach it here, only for our own API, rather than in every helper.
const API_BASE = process.env.REACT_APP_BACKEND_BASE_API;
axios.interceptors.request.use((config) => {
    const { token } = store.getState().authReducer;
    if (token && API_BASE && config.url?.startsWith(API_BASE)) config.headers.Authorization = token;
    return config;
});

export default store;