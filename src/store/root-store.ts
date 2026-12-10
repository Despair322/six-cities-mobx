import { createAPI } from '../services';
import { CatalogStore } from './stores/catalog-store';
import { DetailedOfferStore } from './stores/detailed-offer';
import { FavoritesStore } from './stores/favorites-store';
import { UserStore } from './stores/user-store';

export class RootStore {
  readonly userStore: UserStore;
  readonly catalogStore: CatalogStore;
  readonly favoritesStore: FavoritesStore;
  readonly detailedOfferStore: DetailedOfferStore;
  constructor() {
    const api = createAPI();

    this.userStore = new UserStore(api);
    this.catalogStore = new CatalogStore(api);
    this.detailedOfferStore = new DetailedOfferStore(api);
    this.favoritesStore = new FavoritesStore(
      api,
      (id, isFavorite) => {
        this.catalogStore.setFavoriteStatus(id, isFavorite);
        this.detailedOfferStore.setFavoriteStatus(id, isFavorite);
      },
    );
  }
}
