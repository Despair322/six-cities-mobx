import { observer } from 'mobx-react-lite';
import { useStores } from '../../store/store-context';
import LocationItem from '../../pages/favorites/components/location-item/location-item';

const LocationItemTestStory = observer((): JSX.Element => {
  const { catalogStore } = useStores();
  const activeCity = catalogStore.city;

  return (
    <>
      <LocationItem city="Amsterdam" />
      <output aria-label="Active city">{activeCity}</output>
    </>
  );
});

export default LocationItemTestStory;
