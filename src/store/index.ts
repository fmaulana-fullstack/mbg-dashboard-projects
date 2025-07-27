import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { 
  persistStore, 
  persistReducer, 
  FLUSH, 
  REHYDRATE, 
  PAUSE, 
  PERSIST, 
  PURGE, 
  REGISTER 
} from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // defaults to localStorage for web
import authReducer from './authSlice';

// Configure persist options
const persistConfig = {
  key: 'mbg-erp-root',
  version: 1,
  storage,
  whitelist: ['auth'], // only auth will be persisted
  debug: true, // Enable debug logs for redux-persist
};

// Combine all reducers
const rootReducer = combineReducers({
  auth: authReducer,
  // Add other reducers here as needed
});

// Create persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Create store dengan error handling serializable
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

// Helper: cek localStorage support
function isLocalStorageAvailable() {
  try {
    const test = '__test__';
    window.localStorage.setItem(test, test);
    window.localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

if (!isLocalStorageAvailable()) {
  // eslint-disable-next-line no-alert
  alert('Peringatan: Browser Anda tidak mendukung localStorage. Data login tidak akan tersimpan.');
}

// Create persistor dengan error handling
export const persistor = persistStore(store, null, () => {
  if (typeof window !== 'undefined') {
    window.__PERSIST_REHYDRATED = true;
    window.persistor = persistor;
  }
});

// Otomatis reset state jika error hydratasi/serialisasi
persistor.subscribe(() => {
  try {
    store.getState();
  } catch (err) {
    persistor.purge();
    window.location.reload();
  }
});

// Fungsi reset state (purge redux-persist)
export function resetPersistedState() {
  persistor.purge();
  window.location.reload();
}

// Catatan: Untuk encrypt state, bisa gunakan redux-persist-transform-encrypt
// import createEncryptor from 'redux-persist-transform-encrypt';
// const encryptor = createEncryptor({ secretKey: 'your-key' });
// Tambahkan transforms: [encryptor] di persistConfig jika ingin lebih aman

// Declare global types
declare global {
  interface Window {
    __PERSIST_REHYDRATED?: boolean;
    persistor?: typeof persistor;
  }
}

// Define RootState and AppDispatch types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
