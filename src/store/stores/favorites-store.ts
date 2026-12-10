import { AxiosInstance, isAxiosError } from 'axios';
import { APIRoute, RequestStatus } from '../../constants';
import type { DetailedOffer, Offer } from '../../types';
import { makeAutoObservable, runInAction } from 'mobx';
import { StatusCodes } from 'http-status-codes';

type OnFavoriteStatusChanged = (id: string, isFavorite: boolean) => void;

export class FavoritesStore {
  favorites: Offer[] = [];
  loadingStatus = { favorites: RequestStatus.Idle };
  private favoritesRequest: Promise<Offer[]> | null = null;

  constructor(
    private api: AxiosInstance,
    private onFavoriteStatusChanged: OnFavoriteStatusChanged,
  ) {
    makeAutoObservable<
      FavoritesStore,
      'api' | 'onFavoriteStatusChanged' | 'favoritesRequest'>
      (this, {
        api: false,
        onFavoriteStatusChanged: false,
        favoritesRequest: false,
      });
  }

  get favoritesCount() {
    return this.favorites.length;
  }

  setFavorites(favorites: Offer[]) {
    this.favorites = favorites;
  }

  private applyFavoriteStatus(id: string, isFavorite: boolean) {
    this.onFavoriteStatusChanged(id, isFavorite);

    if (!isFavorite) {
      this.favorites = this.favorites.filter((offer) => offer.id !== id);
    }
  }

  setFavoritesLoadingStatus(loadingStatus: RequestStatus) {
    this.loadingStatus.favorites = loadingStatus;
  }

  fetchFavorites(): Promise<Offer[]> {
    if (this.favoritesRequest) {
      return this.favoritesRequest;
    }

    this.setFavoritesLoadingStatus(RequestStatus.Loading);

    const request = this.api<Offer[]>(APIRoute.Favorites)
      .then(({ data }) => {
        runInAction(() => {
          this.setFavorites(data);
          this.setFavoritesLoadingStatus(RequestStatus.Succeeded);
        });
        return data;
      })
      .catch((error: unknown) => {
        runInAction(() => this.setFavoritesLoadingStatus(RequestStatus.Failed));
        throw error;
      })
      .finally(() => {
        this.favoritesRequest = null;
      });

    this.favoritesRequest = request;
    return request;
  }

  async setFavoriteStatus(id: string, status: boolean): Promise<void> {
    const alreadyInRequestedStateStatus = status
      ? StatusCodes.CONFLICT
      : StatusCodes.NOT_FOUND;

    let response: DetailedOffer;

    try {
      const result = await this.api.post<DetailedOffer>(
        APIRoute.setFavorite(id, status),
        undefined,
        {
          localErrorStatuses: [
            StatusCodes.UNAUTHORIZED,
            alreadyInRequestedStateStatus,
          ],
        },
      );

      response = result.data;
    } catch (error) {
      if (
        isAxiosError(error) &&
        error.response?.status === alreadyInRequestedStateStatus
      ) {
        const favorites = await this.fetchFavorites();
        const isFavorite = favorites.some((offer) => offer.id === id);

        runInAction(()=>{
          this.applyFavoriteStatus(id, isFavorite);
        });

        return;
      }

      if(isAxiosError(error)){
        throw error.response?.status ?? StatusCodes.INTERNAL_SERVER_ERROR;
      }

      throw error;
    }

    runInAction(()=>{
      this.applyFavoriteStatus(response.id, response.isFavorite);
    });

    await this.fetchFavorites();
  }
}
