import { Link, useLocation } from 'react-router-dom';
import { AppRoute } from '../../constants';
import FavoriteCount from './favorite-count';
import { observer } from 'mobx-react-lite';
import { useStores } from '../../store/store-context';

const Navigation = observer((): JSX.Element | null => {
  const { userStore } = useStores();
  const { isAuth, isAuthUnknown, userData } = userStore;
  const location = useLocation();
  const handleSignOut = () => {
    userStore.logout();
  };
  const signOutPath = location.pathname === AppRoute.Favorites
    ? AppRoute.Main
    : `${location.pathname}${location.search}${location.hash}`;

  if (isAuthUnknown) {
    return null;
  }
  return (
    <nav className="header__nav">
      <ul className="header__nav-list">
        <li className="header__nav-item user">
          <Link className="header__nav-link header__nav-link--profile" to={isAuth ? AppRoute.Favorites : `${AppRoute.Login}?redirect=${location.pathname}`}>
            <div className="header__avatar-wrapper user__avatar-wrapper"
              style={userData?.avatarUrl ? { backgroundImage: `url(${userData.avatarUrl})` } : undefined}
            />
            {
              isAuth ?
                <>
                  <span className="header__user-name user__name">{userData?.email}</span>
                  <FavoriteCount />
                </> :
                <span className="header__login">Sign in</span>
            }
          </Link>
        </li>
        {
          isAuth &&
          <li className="header__nav-item">
            <Link className="header__nav-link" to={signOutPath} onClick={handleSignOut}>
              <span className="header__signout">Sign out</span>
            </Link>
          </li>
        }
      </ul>
    </nav >
  );
});

export default Navigation;
