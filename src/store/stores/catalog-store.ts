import { AxiosInstance } from 'axios';
import { APIRoute, DEFAULT_CITY, RequestStatus } from '../../constants';
import type { CityName, Offer, SortType } from '../../types';
import { makeAutoObservable, runInAction } from 'mobx';
import { sortOffers } from '../../utils';

export class CatalogStore {
  city: CityName = DEFAULT_CITY;
  sortType: SortType = 'popular';
  offers: Offer[] = [];
  loadingStatus = { offers: RequestStatus.Idle };

  constructor(private api: AxiosInstance) {
    makeAutoObservable<CatalogStore, 'api'>(this, { api: false });
  }

  get isOffersLoaded() {
    return this.loadingStatus.offers === RequestStatus.Succeeded;
  }

  get cityOffers() {
    return this.offers.filter((offer) => offer.city.name === this.city);
  }

  get sortedOffers() {
    return sortOffers(this.cityOffers, this.sortType);
  }

  get hasCityOffers() {
    return this.cityOffers.length > 0;
  }

  setOffers(offers: Offer[]) {
    this.offers = offers;
  }

  setActiveCity(city: CityName) {
    this.city = city;
  }

  setSortType(sortType: SortType) {
    this.sortType = sortType;
  }

  setOffersLoadingStatus(loadingStatus: RequestStatus) {
    this.loadingStatus.offers = loadingStatus;
  }

  setFavoriteStatus(id: string, isFavorite: boolean) {
    const offer = this.offers.find((item) => item.id === id);

    if (offer) {
      offer.isFavorite = isFavorite;
    }
  }

  async fetchOffers() {
    this.setOffersLoadingStatus(RequestStatus.Loading);
    try {
      const { data } = await this.api<Offer[]>(APIRoute.Offers);
      runInAction(() => {
        this.setOffers(data);
        this.setOffersLoadingStatus(RequestStatus.Succeeded);
      });
    } catch (error) {
      runInAction(() => this.setOffersLoadingStatus(RequestStatus.Failed));
      throw error;
    }
  }
}
