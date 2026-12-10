import { beforeMount } from '@playwright/experimental-ct-react/hooks';
import { MemoryRouter } from 'react-router-dom';
import { RootStore } from '../src/store/root-store';
import { StoreContext } from '../src/store/store-context';
import type { DetailedOffer, Offer, Review, StoredUserData } from '../src/types';
import { AuthorizationStatus, RequestStatus } from '../src/constants';
import type { CityName, SortType } from '../src/types';

export type LegacyInitialState = Partial<{
  user: {
    authorizationStatus: AuthorizationStatus;
    userData: StoredUserData | null;
  };
  catalog: {
    city: CityName;
    sortType: SortType;
    offers: Offer[];
    loadingStatus: { offers: RequestStatus };
  };
  favorites: {
    favorites: Offer[];
    loadingStatus: { favorites: RequestStatus };
  };
  detailedOffer: {
    detailedOffer: DetailedOffer | null;
    nearbyOffers: Offer[];
    reviews: Review[];
    loadingStatus: {
      detailedOffer: RequestStatus;
      nearbyOffers: RequestStatus;
      reviews: RequestStatus;
    };
  };
}>;

interface CustomHooksConfig {
  initialState?: LegacyInitialState;
  initialEntries?: string[];
}

beforeMount<CustomHooksConfig>(({ App, hooksConfig }) => {
  const store = new RootStore();
  const initialState = hooksConfig?.initialState;

  if (initialState?.user) {
    store.userStore.requireAuthorization(initialState.user.authorizationStatus);
    if (initialState.user.userData) {
      store.userStore.setUserData(initialState.user.userData);
    }
  }

  if (initialState?.catalog) {
    store.catalogStore.setActiveCity(initialState.catalog.city);
    store.catalogStore.setSortType(initialState.catalog.sortType);
    store.catalogStore.setOffers(initialState.catalog.offers);
    store.catalogStore.setOffersLoadingStatus(initialState.catalog.loadingStatus.offers);
  }

  if (initialState?.favorites) {
    store.favoritesStore.setFavorites(initialState.favorites.favorites);
    store.favoritesStore.setFavoritesLoadingStatus(initialState.favorites.loadingStatus.favorites);
  }

  if (initialState?.detailedOffer) {
    if (initialState.detailedOffer.detailedOffer) {
      store.detailedOfferStore.setOffer(initialState.detailedOffer.detailedOffer);
    }
    store.detailedOfferStore.setNearbyOffers(initialState.detailedOffer.nearbyOffers);
    store.detailedOfferStore.setReviews(initialState.detailedOffer.reviews);
    store.detailedOfferStore.setOfferLoadingStatus(initialState.detailedOffer.loadingStatus.detailedOffer);
    store.detailedOfferStore.setNearbyOffersLoadingStatus(initialState.detailedOffer.loadingStatus.nearbyOffers);
    store.detailedOfferStore.setReviewsLoadingStatus(initialState.detailedOffer.loadingStatus.reviews);
  }

  return Promise.resolve(
    <StoreContext.Provider value={store}>
      <MemoryRouter initialEntries={hooksConfig?.initialEntries}>
        <App />
      </MemoryRouter>
    </StoreContext.Provider>
  );
});
