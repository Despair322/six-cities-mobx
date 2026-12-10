import { Helmet } from 'react-helmet-async';
import { Fragment, Suspense, useEffect, useMemo, useRef } from 'react';
import Image from './components/image';
import Rating from '../../components/rating';
import Goods from './components/goods';
import Reviews from './components/reviews';
import Card from '../../components/card';
import CitiesMap from '../../components/cities-map';
import Spinner from '../../components/spinner';
import FavoriteButton from '../../components/favorite-button';
import OfferHost from './components/offer-host';
import { AppRoute, CardVariants, FavoriteButtonVariants, MapVariants, RatingVariants, RequestStatus } from '../../constants';
import { capitalize, mapToPoint } from '../../utils';
import { Navigate, useParams } from 'react-router-dom';
import { useStores } from '../../store/store-context';
import { observer } from 'mobx-react-lite';

const MAX_IMAGES = 6;

const Offer = observer((): JSX.Element => {
  const { id } = useParams<{ id: string }>();
  const { detailedOfferStore } = useStores();
  const { detailedOffer, topTenResentReviews, reviewsCount, loadingStatus, closestNearbyOffers} = detailedOfferStore;
  const offerRef = useRef<HTMLElement | null>(null);

  const images = useMemo(() =>
    detailedOffer?.images ?? [], [detailedOffer?.images]
  );
  const slicedImages = useMemo(() =>
    images.slice(0, MAX_IMAGES), [images]
  );

  const activePoint = useMemo(() => {
    if (!detailedOffer) {
      return null;
    }
    return mapToPoint(detailedOffer);
  }, [detailedOffer]);

  const nearPoints = useMemo(() =>
    Array.isArray(closestNearbyOffers) ? closestNearbyOffers.map(mapToPoint) : [], [closestNearbyOffers]);

  const allPoints = useMemo(
    () => activePoint ? [...nearPoints, activePoint] : nearPoints,
    [nearPoints, activePoint]
  );

  useEffect(() => {
    if (id) {
      let isActive = true;
      void detailedOfferStore.fetchOffer(id)
        .then(() => {
          if (isActive) {
            return Promise.allSettled([
              detailedOfferStore.fetchNearbyOffers(id),
              detailedOfferStore.fetchReviews(id),
            ]);
          }
        })
        .catch(() => {
          // The store updates the offer loading status, which controls the error UI.
        });

      offerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return () => {
        isActive = false;
      };
    }
    offerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [detailedOfferStore, id]);

  if (loadingStatus.detailedOffer === RequestStatus.Failed) {
    return <Navigate to={AppRoute.NotFound} replace />;
  }

  if (loadingStatus.detailedOffer === RequestStatus.Idle || !detailedOffer) {
    return <Spinner label="Loading offer" />;
  }

  const isBackgroundLoading = detailedOffer.id !== id || loadingStatus.detailedOffer === RequestStatus.Loading;


  const { title, description, type, price, goods, host, isFavorite, isPremium, rating, bedrooms, maxAdults, city } = detailedOffer;

  return (
    <Fragment>

      <Helmet>
        <title>Offer</title>
      </Helmet>

      <main className="page__main page__main--offer"
        style={{
          opacity: isBackgroundLoading ? 0.5 : 1,
          transition: 'opacity 0.2s ease-in-out',
          pointerEvents: isBackgroundLoading ? 'none' : 'auto'
        }}
      >
        <section ref={offerRef} className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {slicedImages.length > 0
                && slicedImages.map((image) => <Image key={image} src={image} />)}
            </div>
          </div>
          <div className="offer__container container">
            <div className="offer__wrapper">
              {isPremium && (
                <div className="offer__mark">
                  <span>Premium</span>
                </div>
              )}
              <div className="offer__name-wrapper">
                <h1 className="offer__name">
                  {title}
                </h1>
                <FavoriteButton isFavorite={isFavorite} id={id as string} variant={FavoriteButtonVariants.Offer} />
              </div>
              <Rating rating={rating} variant={RatingVariants.Offer} />
              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">
                  {capitalize(type)}
                </li>
                <li className="offer__feature offer__feature--bedrooms">
                  {bedrooms} {bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
                </li>
                <li className="offer__feature offer__feature--adults">
                  Max {maxAdults} {maxAdults === 1 ? 'adult' : 'adults'}
                </li>
              </ul>
              <div className="offer__price">
                <b className="offer__price-value">&euro;{price}</b>
                <span className="offer__price-text">&nbsp;night</span>
              </div>
              {goods && goods.length > 0 && <Goods goods={goods} />}
              <OfferHost host={host} description={description} />
              <Reviews reviews={topTenResentReviews} reviewsCount={reviewsCount} />
            </div>
          </div>
          <Suspense fallback={<section className="offer__map map" />}>
            <CitiesMap city={city} points={allPoints} variant={MapVariants.Offer} selectedPoint={detailedOffer.id === id ? id : null} />
          </Suspense>
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">Other places in the neighbourhood</h2>
            <div className="near-places__list places__list">
              {(loadingStatus.nearbyOffers === RequestStatus.Idle || loadingStatus.nearbyOffers === RequestStatus.Loading) && <Spinner label="Loading nearby places" />}
              {loadingStatus.nearbyOffers === RequestStatus.Failed && <p>Unable to load nearby places.</p>}
              {loadingStatus.nearbyOffers === RequestStatus.Succeeded && closestNearbyOffers.map((offer) =>
                <Card key={offer.id} offer={offer} variant={CardVariants.Near} />)}
            </div>
          </section>
        </div>
      </main>
    </Fragment>
  );
});

export default Offer;
