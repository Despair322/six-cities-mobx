import classNames from 'classnames';
import { memo, useEffect, useRef, useState } from 'react';
import { SORT_OPTIONS } from '../../../../constants';
import type { SortType } from '../../../../types';
import { useStores } from '../../../../store/store-context';

const SortForm = ((): JSX.Element => {
  const { catalogStore } = useStores();
  const { sortType } = catalogStore;
  const activeSortText = SORT_OPTIONS.find(({ value }) => value === sortType)?.title;
  const [isOpen, setIsOpen] = useState(false);
  const sortingTypeRef = useRef<HTMLSpanElement | null>(null);

  const handleSortDropDownClick = () => {
    setIsOpen(true);
  };

  const handleSortDropdownClickOutside = (evt: MouseEvent) => {
    if (evt.target !== sortingTypeRef.current) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener('click', handleSortDropdownClickOutside);
    return () => {
      document.removeEventListener('click', handleSortDropdownClickOutside);
    };
  }, []);


  const handleOptionClick = (newSortType: SortType) => {
    setIsOpen(false);
    void catalogStore.setSortType(newSortType);
  };

  return (
    <form className="places__sorting" action="#" method="get">
      <span className="places__sorting-caption">Sort by</span>
      <span className="places__sorting-type" tabIndex={0} onClick={handleSortDropDownClick} ref={sortingTypeRef}>
        {activeSortText}
        <svg className="places__sorting-arrow" width="7" height="4">
          <use xlinkHref="#icon-arrow-select"></use>
        </svg>
      </span>
      <ul className={classNames('places__options places__options--custom', { 'places__options--opened': isOpen })}>

        {SORT_OPTIONS.map(({ value, title }) => (
          <li key={value} className={classNames('places__option', { 'places__option--active': value === sortType })}
            value={value} tabIndex={0}
            onClick={() => handleOptionClick(value)}
          >
            {title}
          </li>
        ))}

      </ul>
    </form>
  );
});

const MemoizedSortForm = memo(SortForm);

export default MemoizedSortForm;
