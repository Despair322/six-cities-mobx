import { lazy, useEffect } from 'react';
import { Route, Routes, useSearchParams } from 'react-router-dom';
import { AppRoute, AuthorizationStatus } from '../../constants';
import ProtectedRoute from '../protected-route';
import Layout from '../layout';
import { HelmetProvider } from 'react-helmet-async';
import { observer } from 'mobx-react-lite';
import { useStores } from '../../store/store-context';
import { showErrorToast } from '../../services';
const Main = lazy(() => import('../../pages/main/main'));
const Favorites = lazy(() => import('../../pages/favorites/favorites'));
const OfferPage = lazy(() => import('../../pages/offer/offer'));
const NotFound = lazy(() => import('../../pages/not-found/not-found'));
const Login = lazy(() => import('../../pages/login/login'));

const App = observer((): JSX.Element => {
  const { userStore, favoritesStore } = useStores();
  const isAuth = userStore.isAuth;
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect') || AppRoute.Main;

  useEffect(() => {
    if (isAuth) {
      void favoritesStore.fetchFavorites().catch(() => {
        showErrorToast('Unable to load favorites. Please try again.');
      });
    }
  }, [isAuth, favoritesStore]);

  return (
    <HelmetProvider>
      <Routes>
        <Route path={AppRoute.Main} element={<Layout />}>
          <Route
            index
            element={<Main />}
          />
          <Route
            path={AppRoute.Login}
            element={
              <ProtectedRoute isNavigate={isAuth} navigateTo={redirectPath} >
                <Login />
              </ProtectedRoute>
            }
          />
          <Route
            path={AppRoute.Offer}
            element={<OfferPage />}
          />
          <Route
            path={AppRoute.Favorites}
            element={
              <ProtectedRoute isNavigate={userStore.authorizationStatus === AuthorizationStatus.NoAuth} navigateTo={`${AppRoute.Login}?redirect=${AppRoute.Favorites}`} >
                <Favorites />
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={<NotFound />}
          />
        </Route>
      </Routes>
    </HelmetProvider>
  );
});

export default App;
