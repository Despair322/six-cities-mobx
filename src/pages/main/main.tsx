import { Helmet } from 'react-helmet-async';
import { Fragment, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PlacesList from './components/places-list';
import LocationsList from './components/location-list';
import CitiesMap from '../../components/cities-map';
import SortForm from './components/sort-form';
import Spinner from '../../components/spinner';
import { MapVariants, RequestStatus } from '../../constants';
import { mapToPoint } from '../../utils';
import type { CityName } from '../../types';
import classNames from 'classnames';
import { observer } from 'mobx-react-lite';
import { useStores } from '../../store/store-context';

const Main = observer((): JSX.Element => {
  const { catalogStore } = useStores();
  const { loadingStatus, isOffersLoaded, city, sortedOffers, hasCityOffers } = catalogStore;

  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);

  const placesRef = useRef<HTMLElement | null>(null);
  const previousCityRef = useRef(city);

  const sortedPoints = useMemo(
    () => mapToPoint(sortedOffers),
    [sortedOffers]
  );

  const currentCityInfo = useMemo(() =>
    sortedOffers[0]?.city ?? {
      name: city,
      location: { latitude: 48.85661, longitude: 2.351499, zoom: 13 }
    }, [sortedOffers, city]);

  const handleOfferMouseEnter = useCallback((id: string | null) => {
    setActiveOfferId(id);
  }, []);

  const handleOfferMouseLeave = useCallback(() => {
    setActiveOfferId(null);
  }, []);

  const handleCityClick = useCallback((newCity: CityName) => {
    catalogStore.setActiveCity(newCity);
  }, [catalogStore]);

  useEffect(() => {
    void catalogStore.fetchOffers();
  }, [catalogStore]);

  useEffect(() => {
    if (previousCityRef.current !== city) {
      placesRef.current?.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
      previousCityRef.current = city;
    }
  }, [city]);

  return (
    <Fragment>
      <Helmet>
        <title>6 Cities</title>
      </Helmet>
      <main className={classNames('page__main', 'page__main--index', { 'page__main--index-empty': !hasCityOffers && isOffersLoaded })}>
        <h1 className="visually-hidden">Cities</h1>
        <div className="tabs">
          <section className="locations container">
            <LocationsList activeCity={city} onClick={handleCityClick} />
          </section>
        </div>
        <div className="cities">
          <div className={classNames('cities__places-container', { 'cities__places-container--empty': !hasCityOffers }, 'container')}>
            {isOffersLoaded && !hasCityOffers ? (
              <section className="cities__no-places">
                <div className="cities__status-wrapper tabs__content">
                  <b className="cities__status">No places to stay available</b>
                  <p className="cities__status-description">We could not find any property available at the moment in {currentCityInfo.name}</p>
                </div>
              </section>
            ) : (
              <section ref={placesRef} className="cities__places places">
                <h2 className="visually-hidden">Places</h2>
                {(loadingStatus.offers === RequestStatus.Idle || loadingStatus.offers === RequestStatus.Loading) && <Spinner label="Loading offers" />}
                {loadingStatus.offers === RequestStatus.Failed && <p>Unable to load offers.</p>}
                {isOffersLoaded && (
                  <>
                    <b className="places__found">{hasCityOffers ? `${sortedOffers.length} place${sortedOffers.length > 1 ? 's' : ''} to stay in ${city}` : 'No places to stay available'}</b>
                    <SortForm />
                    <PlacesList offers={sortedOffers} onMouseEnter={handleOfferMouseEnter} onMouseLeave={handleOfferMouseLeave} />
                  </>
                )}
              </section>
            )}

            <div className="cities__right-section">
              {hasCityOffers && (
                <Suspense fallback={<section className="cities__map map" />}>
                  <CitiesMap
                    city={currentCityInfo}
                    points={sortedPoints}
                    selectedPoint={activeOfferId}
                    variant={MapVariants.Main}
                  />
                </Suspense>
              )}
            </div>
          </div>
        </div>
      </main >
    </Fragment >
  );
});

export default Main;
