import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import {BrowserRouter} from 'react-router-dom'
import {Provider} from 'react-redux'
import {configureStore} from '@reduxjs/toolkit'
import { HelmetProvider } from 'react-helmet-async'
import cartReducer from './redux/cartSlice' // 1. IMPORT THE REDUCER

// We will setup the real store later, for now let's make a dummy one to prevent errors
const store = configureStore({
  reducer: {
    cart: cartReducer, // 2. ADD THE REDUCER TO THE STORE
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
      </HelmetProvider>
    </Provider>
  </React.StrictMode>
)