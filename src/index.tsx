import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './components/app';
import { getToken } from './services';
import { HashRouter } from 'react-router-dom';
import { RootStore } from './store/root-store';
import { StoreContext } from './store/store-context';


const rootStore = new RootStore();

if (getToken()) {
  void rootStore.userStore.checkAuth().catch((error: unknown) => {
    // eslint-disable-next-line no-console
    console.error('Authentication check failed', error);
  });
} else {
  rootStore.userStore.setUnauthenticated();
}

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <StoreContext.Provider value={rootStore}>
      <HashRouter>
        <App />
      </HashRouter>
    </StoreContext.Provider>
  </React.StrictMode>
);
