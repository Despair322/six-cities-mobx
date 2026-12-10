import { Link } from 'react-router-dom';
import classNames from 'classnames';
import { AppRoute, CardVariants, FavoriteButtonVariants, RatingVariants } from '../../constants';
import type { CardProps } from './card.types';
import Rating from '../rating/rating';
import FavoriteisButton from '../favorite-button/favorite-button';
import { observer } from 'mobx-react-lite';
import { capitalize } from '../../utils';

function Card({ offer, onMouseEnter, onMouseLeave, variant = CardVariants.Main }: CardProps): JSX.Element {
  const { id, isPremium, previewImage, price, isFavorite, rating, title, type } = offer;
  const offerPath = AppRoute.OfferById(id);
  const isMain = variant === CardVariants.Main;
  const isNear = variant === CardVariants.Near;
  const isFavorites = variant === CardVariants.Favorites;
  const imageWidth = isFavorites ? 150 : 260;
  const imageHeight = isFavorites ? 110 : 200;

  return (
    <article
      className={classNames(
        { 'cities__card': isMain },
        { 'favorites__card': isFavorites },
        { 'near-places__card': isNear },
        'place-card')}
      onMouseEnter={onMouseEnter ? () => onMouseEnter(offer?.id) : undefined}
      onMouseLeave={onMouseLeave}
    >
      {isPremium && (
        <div className="place-card__mark">
          <span>Premium</span>
        </div>
      )}
      <div className={classNames(
        { 'cities__image-wrapper': isMain },
        { 'favorites__image-wrapper': isFavorites },
        { 'near-places__image-wrapper': isNear },
        'place-card__image-wrapper')}
      >
        <Link to={offerPath}>
          <img className="place-card__image" src={previewImage} width={imageWidth} height={imageHeight} alt="Place image" />
        </Link>
      </div>
      <div className={classNames(
        { 'favorites__card-info': isFavorites },
        'place-card__info')}
      >
        <div className="place-card__price-wrapper">
          <div className="place-card__price">
            <b className="place-card__price-value">&euro;{price}</b>
            <span className="place-card__price-text">&#47;&nbsp;night</span>
          </div>
          <FavoriteisButton isFavorite={isFavorite} id={id} variant={FavoriteButtonVariants.Card} />
        </div>
        <Rating rating={rating} variant={RatingVariants.Card} />
        <h2 className="place-card__name">
          <Link to={offerPath}>{title}</Link>
        </h2>
        <p className="place-card__type">{capitalize(type)}</p>
      </div>
    </article >
  );
}

const ObservedCard = observer(Card);

export default ObservedCard;
