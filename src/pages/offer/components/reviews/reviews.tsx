import Form from './form';
import Spinner from '../../../../components/spinner';
import ReviewComponent from './review';
import { RequestStatus } from '../../../../constants';
import type { Review } from '../../../../types';
import { observer } from 'mobx-react-lite';
import { useStores } from '../../../../store/store-context';

type ReviewsProps = {
  reviews: Review[];
  reviewsCount: number;
};

function Reviews({ reviews, reviewsCount }: ReviewsProps): JSX.Element {
  const { userStore, detailedOfferStore } = useStores();
  const { isAuth } = userStore;
  const hasReviews = reviews && reviews.length > 0;
  const isLoading = detailedOfferStore.loadingStatus.reviews === RequestStatus.Idle || detailedOfferStore.loadingStatus.reviews === RequestStatus.Loading;
  return (
    <section className="offer__reviews reviews">
      {isLoading && <Spinner label="Loading reviews" />}
      {detailedOfferStore.loadingStatus.reviews === RequestStatus.Failed && <p>Unable to load reviews.</p>}
      {detailedOfferStore.loadingStatus.reviews === RequestStatus.Succeeded && (
        <>
          <h2 className="reviews__title">
            {hasReviews
              ? <>Reviews &middot; <span className="reviews__amount">{reviewsCount}</span></>
              : 'There are no reviews yet'}
          </h2>
          {hasReviews &&
            <ul className="reviews__list">
              {reviews.map((review) => <ReviewComponent key={review.id} review={review} />)}
            </ul>}
        </>
      )}
      {isAuth && <Form />}
    </section>
  );
}

const MemoizedReviews = observer(Reviews);

export default MemoizedReviews;
