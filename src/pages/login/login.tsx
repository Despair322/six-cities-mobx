import { FormEvent, Fragment, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { AppRoute } from '../../constants';
import type { LoginLocationState } from '../../types';
import { getRandomCity } from '../../utils';
import { useStores } from '../../store/store-context';
import { observer } from 'mobx-react-lite';
import { showErrorToast } from '../../services';

const LoginScreen = observer((): JSX.Element => {
  const { userStore, catalogStore } = useStores();
  const { isAuth } = userStore;

  const city = getRandomCity();
  const location = useLocation();
  const locationState = location.state as LoginLocationState | null;
  const fromPage = locationState?.from?.pathname || AppRoute.Main;

  const [loginError, setLoginError] = useState<string | null>(null);

  const loginRef = useRef<HTMLInputElement | null>(null);
  const passwordRef = useRef<HTMLInputElement | null>(null);

  const handleCityClick = () => {
    catalogStore.setActiveCity(city);
  };

  const handleFormSubmit = async (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault();
    setLoginError(null);
    if (loginRef.current === null || passwordRef.current === null) {
      return;
    }

    try {
      await userStore.login({
        email: loginRef.current.value,
        password: passwordRef.current.value,
      });
    } catch (error: unknown) {
      if (typeof error === 'string') {
        setLoginError(error);
      } else {
        showErrorToast('Unable to sign in. Please try again.');
      }
    }
  };

  if (isAuth) {
    return <Navigate to={fromPage} replace />;
  }

  return (
    <Fragment>
      <Helmet>
        <title>Login</title>
      </Helmet>

      <main className="page__main page__main--login">
        <div className="page__login-container container">
          <section className="login">
            <h1 className="login__title">Sign in</h1>
            <form
              className="login__form form"
              action="#"
              method="post"
              onSubmit={(evt) => {
                void handleFormSubmit(evt);
              }}
            >
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden">E-mail</label>
                <input ref={loginRef} className="login__input form__input" type="email" name="email" placeholder="Email" required />
              </div>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden">Password</label>
                <input ref={passwordRef} className="login__input form__input" type="password" name="password" placeholder="Password" required minLength={2} />
              </div>
              {loginError && <p className="login__error" role="alert">{loginError}</p>}
              <button className="login__submit form__submit button" type="submit">Sign in</button>
            </form>
          </section>
          <section className="locations locations--login locations--current">
            <div className="locations__item">
              <Link className="locations__item-link" to={AppRoute.Main} onClick={handleCityClick}>
                <span>{city}</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </Fragment >
  );
});

export default LoginScreen;
