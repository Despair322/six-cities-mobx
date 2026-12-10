import classNames from 'classnames';
import { useMemo } from 'react';
import { observer } from 'mobx-react-lite';
import { debounce } from '../../utils';
import { AppRoute, FavoriteButtonVariants } from '../../constants';
import type { FavoriteButtonProps } from './favorite-button.types';
import { useLocation, useNavigate } from 'react-router-dom';
import { StatusCodes } from 'http-status-codes';
import { useStores } from '../../store/store-context';
import { showErrorToast } from '../../services';

const FavoriteButton = observer(({ isFavorite, id, variant }: FavoriteButtonProps): JSX.Element => {
  const { userStore, favoritesStore } = useStores();
  const { isAuth } = userStore;
  const navigate = useNavigate();
  const location = useLocation();
  const isCard = variant === FavoriteButtonVariants.Card;

  const handleFavoriteClick = useMemo(
    () => debounce(() => {
      if (!isAuth) {
        navigate(`${AppRoute.Login}?redirect=${location.pathname}`,
          { replace: true });
        return;
      }

      void favoritesStore.setFavoriteStatus(id, !isFavorite).catch((error: unknown) => {
        if (error === StatusCodes.UNAUTHORIZED) {
          navigate(`${AppRoute.Login}?redirect=${location.pathname}`, {
            replace: true,
          });
        } else {
          showErrorToast('Unable to update favorites. Please try again.');
        }
      });
    }, 300),
    [id, isFavorite, location, navigate, isAuth, favoritesStore],
  );

  return (
    <button
      className={
        classNames(
          { 'place-card__bookmark-button': isCard },
          { 'offer__bookmark-button': !isCard },
          'button',
          { 'place-card__bookmark-button--active': isAuth && isFavorite && isCard },
          { 'offer__bookmark-button--active': isAuth && isFavorite && !isCard },
        )
      }
      type="button"
      onClick={handleFavoriteClick}
    >
      <svg className={classNames(
        { 'place-card__bookmark-icon': isCard },
        { 'offer__bookmark-icon': !isCard }
      )} width={isCard ? '18' : '32'} height={isCard ? '19' : '33'}
      >
        <use xlinkHref="#icon-bookmark" > </use>
      </svg>
      <span className="visually-hidden" > {isAuth && isFavorite ? 'In bookmarks' : 'To bookmarks'} </span>
    </button>
  );
});

export default FavoriteButton;
