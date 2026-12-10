import { Helmet } from 'react-helmet-async';
import { Fragment, useEffect } from 'react';
import Card from '../../components/card';
import { groupFavoritesByCity } from '../../utils';
import { CardVariants, RequestStatus } from '../../constants';
import Spinner from '../../components/spinner/spinner';
import LocationItem from './components/location-item';
import classNames from 'classnames';
import { useStores } from '../../store/store-context';
import { observer } from 'mobx-react-lite';

const Favorites = observer((): JSX.Element => {
  const { favoritesStore } = useStores();
  const { favorites, loadingStatus } = favoritesStore;

  const groupedFavorites = groupFavoritesByCity(favorites);
  const isEmpty = favorites.length === 0;

  useEffect(() => {
    void favoritesStore.fetchFavorites().catch(() => {
      // The store records the failure status displayed below.
    });
  }, [favoritesStore]);

  if (
    loadingStatus.favorites === RequestStatus.Idle ||
    loadingStatus.favorites === RequestStatus.Loading
  ) {
    return <Spinner label="Loading favorites" />;
  }

  if (loadingStatus.favorites === RequestStatus.Failed) {
    return <p>Unable to load favorites.</p>;
  }
  return (
    <Fragment>
      <Helmet>
        <title>Favorites</title>
      </Helmet>
      <main className={classNames('page__main page__main--favorites', { ' page__main--favorites-empty': isEmpty })}>
        <div className="page__favorites-container container">
          {isEmpty ? (
            <section className='favorites favorites--empty'>
              <h1 className="visually-hidden">Favorites (empty)</h1>
              <div className="favorites__status-wrapper">
                <b className="favorites__status">Nothing yet saved.</b>
                <p className="favorites__status-description">Save properties to narrow down search or plan your future trips.</p>
              </div>
            </section>
          ) : (
            <section className='favorites'>
              <h1 className="favorites__title">Saved listing</h1>
              <ul className="favorites__list">
                {groupedFavorites.map(({ city, offers }) => (
                  city && offers && offers.length > 0 && (
                    <li className="favorites__locations-items" key={city}>
                      <LocationItem city={city} />
                      <div className="favorites__places">
                        {offers.map((offer) => (
                          <Card key={offer.id} offer={offer} variant={CardVariants.Favorites} />
                        ))}
                      </div>
                    </li>
                  )))}
              </ul>
            </section>
          )}
        </div>
      </main >
    </Fragment >
  );
});

export default Favorites;
