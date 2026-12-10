import { memo } from 'react';
import { Link } from 'react-router-dom';
import { AppRoute } from '../../../../constants';
import type { CityName } from '../../../../types';
import { useStores } from '../../../../store/store-context';

type LocationItemProps = {
  city: CityName;
};

function LocationItem({ city }: LocationItemProps): JSX.Element {

  const { catalogStore } = useStores();
  const handleLocationClick = () => {
    catalogStore.setActiveCity(city);
  };

  return (
    <div className="favorites__locations locations locations--current">
      <div className="locations__item">
        <Link className="locations__item-link" to={AppRoute.Main} onClick={handleLocationClick}>
          <span>{city}</span>
        </Link>
      </div>
    </div>
  );
}

const MemoizedLocationItem = memo(LocationItem);

export default MemoizedLocationItem;
