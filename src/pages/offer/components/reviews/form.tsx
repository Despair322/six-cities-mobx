import { Fragment, useState } from 'react';
import type { FormData } from '../../../../types';
import { useStores } from '../../../../store/store-context';

const RATINGS = [
  { value: 5, title: 'perfect' },
  { value: 4, title: 'good' },
  { value: 3, title: 'not bad' },
  { value: 2, title: 'badly' },
  { value: 1, title: 'terribly' },
];

const PasswordConstraints = {
  MIN_LENGTH: 50,
  MAX_LENGTH: 300,
};

function Form(): JSX.Element | null {
  const { detailedOfferStore } = useStores();
  const id = detailedOfferStore.detailedOfferId || '0';
  const [isDisabled, setIsDisabled] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    rating: '',
    review: '',
  });


  function handleInputChange(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setFormData((prevFormData) => ({
      ...prevFormData,
      [name]: value,
    }));
  }

  async function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ratingNumber = Number(formData.rating);
    setIsDisabled(true);
    try {
      await detailedOfferStore.postRiview(id, formData.review, ratingNumber);
      setFormData({
        rating: '',
        review: '',
      });
    } finally {
      setIsDisabled(false);
    }
  }

  return (
    <form className="reviews__form form" action="#" method="post" onSubmit={handleFormSubmit}>
      <label className="reviews__label form__label" htmlFor="review">Your review</label>
      <div className="reviews__rating-form form__rating">
        {RATINGS.map(({ value, title }) => (
          <Fragment key={value}>
            <input className="form__rating-input visually-hidden" name="rating" value={value} id={`${value}-stars`} type="radio" onChange={handleInputChange} checked={formData.rating === String(value)} disabled={isDisabled} />
            <label htmlFor={`${value}-stars`} className="reviews__rating-label form__rating-label" title={title} >
              <svg className="form__star-image" width="37" height="33">
                <use xlinkHref="#icon-star"></use>
              </svg>
            </label>
          </Fragment>)
        )}
      </div>
      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        value={formData.review}
        onChange={handleInputChange}
        disabled={isDisabled}
      >
      </textarea>
      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set <span className="reviews__star">rating</span> and describe your stay with at least <b className="reviews__text-amount">{PasswordConstraints.MIN_LENGTH} characters</b>.
        </p>
        <button className="reviews__submit form__submit button" type="submit"
          disabled={formData.rating.length === 0 || formData.review.length < PasswordConstraints.MIN_LENGTH || formData.review.length > PasswordConstraints.MAX_LENGTH || isDisabled}
        >
          Submit
        </button>
      </div>
    </form>
  );
}

export default Form;
