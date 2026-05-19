import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import storageSession from 'redux-persist/lib/storage';
import vendorAuthReducer from '../features/vendor/vendorAuthSlice';
import catalogReducer from '../features/catalog/catalogSlice';
import transactionReducer from '../features/transactions/transactionSlice';

const persistConfig = { key: 'fooddash', storage: storageSession };

const rootReducer = combineReducers({
  vendor: vendorAuthReducer,
  catalog: catalogReducer,
  transactions: transactionReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefault) => getDefault({ serializableCheck: false }),
});

const persistor = persistStore(store);
export default persistor;
