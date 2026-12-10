import { observer } from 'mobx-react-lite';
import { useStores } from '../../store/store-context';

const FavoriteCount = observer((): JSX.Element => {
  const { favoritesStore } = useStores();

  return (
    <span className="header__favorite-count">{favoritesStore.favoritesCount}</span>
  );
});

export default FavoriteCount;
