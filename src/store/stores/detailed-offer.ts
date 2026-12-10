import { AxiosInstance, isAxiosError } from 'axios';
import { APIRoute, RequestStatus } from '../../constants';
import type { DetailedOffer, Offer, Review } from '../../types';
import { makeAutoObservable, runInAction } from 'mobx';
import { StatusCodes } from 'http-status-codes';
import { showErrorToast } from '../../services';

const MAX_RECENT_REVIEWS = 10;
const MAX_NEARBY_OFFERS = 3;

export class DetailedOfferStore {
  detailedOffer: DetailedOffer | null = null;
  nearbyOffers: Offer[] = [];
  reviews: Review[] = [];
  loadingStatus = {
    detailedOffer: RequestStatus.Idle,
    nearbyOffers: RequestStatus.Idle,
    reviews: RequestStatus.Idle,
  };

  constructor(private api: AxiosInstance) {
    makeAutoObservable<DetailedOfferStore, 'api'>(this, { api: false });
  }

  get reviewsCount() {
    return this.reviews.length;
  }

  get detailedOfferId() {
    return this.detailedOffer?.id;
  }

  get topTenResentReviews() {
    return [...this.reviews]
      .sort((firstReview, secondReview) => new Date(secondReview.date).getTime() - new Date(firstReview.date).getTime())
      .slice(0, MAX_RECENT_REVIEWS);
  }

  get closestNearbyOffers(){
    return [...this.nearbyOffers].slice(0, MAX_NEARBY_OFFERS);
  }

  setOffer(offer: DetailedOffer) {
    this.detailedOffer = offer;
  }

  setOfferLoadingStatus(status: RequestStatus) {
    this.loadingStatus.detailedOffer = status;
  }

  setNearbyOffers(offers: Offer[]) {
    this.nearbyOffers = offers;
  }

  setNearbyOffersLoadingStatus(status: RequestStatus) {
    this.loadingStatus.nearbyOffers = status;
  }

  setReviews(reviews: Review[]) {
    this.reviews = reviews;
  }

  setReviewsLoadingStatus(status: RequestStatus) {
    this.loadingStatus.reviews = status;
  }

  setFavoriteStatus(id: string, isFavorite: boolean) {
    if (this.detailedOffer && this.detailedOfferId === id) {
      this.detailedOffer.isFavorite = isFavorite;
    } else {
      this.nearbyOffers.forEach((offer) => {
        if (offer.id === id) {
          offer.isFavorite = isFavorite;
        }
      });
    }
  }

  async fetchOffer(id: string) {
    this.setOfferLoadingStatus(RequestStatus.Loading);
    try {
      const { data } = await this.api.get<DetailedOffer>(APIRoute.OfferById(id));
      runInAction(() => {
        this.setOffer(data);
        this.setOfferLoadingStatus(RequestStatus.Succeeded);
      });
    } catch (error) {
      runInAction(() => this.setOfferLoadingStatus(RequestStatus.Failed));
      throw error;
    }
  }

  async fetchNearbyOffers(id: string) {
    this.setNearbyOffersLoadingStatus(RequestStatus.Loading);
    try {
      const { data } = await this.api.get<Offer[]>(APIRoute.NearbyOffers(id));
      runInAction(() => {
        this.setNearbyOffers(data);
        this.setNearbyOffersLoadingStatus(RequestStatus.Succeeded);
      });
    } catch (error) {
      runInAction(() => this.setNearbyOffersLoadingStatus(RequestStatus.Failed));
      throw error;
    }
  }

  async fetchReviews(id: string) {
    this.setReviewsLoadingStatus(RequestStatus.Loading);
    try {
      const { data } = await this.api.get<Review[]>(APIRoute.Reviews(id));
      runInAction(() => {
        this.setReviews(data);
        this.setReviewsLoadingStatus(RequestStatus.Succeeded);
      });
    } catch (error) {
      runInAction(() => this.setReviewsLoadingStatus(RequestStatus.Failed));
      throw error;
    }
  }

  async postRiview(id: string, comment: string, rating: number) {
    try {
      await this.api.post<Review>(
        APIRoute.Reviews(id),
        { comment, rating },
        { localErrorStatuses: [StatusCodes.BAD_REQUEST, StatusCodes.NOT_FOUND] },
      );
    } catch (error) {
      if (!isAxiosError(error) || error.response?.status !== StatusCodes.UNAUTHORIZED) {
        showErrorToast('Failed to send review.');
      }
      throw error;
    }
    await this.fetchReviews(id);
  }
}
