import { makeAutoObservable, runInAction } from 'mobx';
import { APIRoute, AuthorizationStatus } from '../../constants';
import type { AuthData, StoredUserData, UserData } from '../../types';
import { isAxiosError, type AxiosInstance } from 'axios';
import { StatusCodes } from 'http-status-codes';
import { removeToken, saveToken } from '../../services';


export class UserStore {
  userData: StoredUserData | null = null;
  authorizationStatus = AuthorizationStatus.Unknown;

  constructor(private api: AxiosInstance) {
    makeAutoObservable<UserStore, 'api'>(this, { api: false });
  }

  setUserData(userData: StoredUserData) {
    this.userData = userData;
  }

  requireAuthorization(status: AuthorizationStatus) {
    this.authorizationStatus = status;
  }

  setAuthenticatedUser(user: UserData) {
    const { email, avatarUrl, isPro, name } = user;
    this.userData = { email, avatarUrl, isPro, name };
    this.authorizationStatus = AuthorizationStatus.Auth;
  }

  setUnauthenticated() {
    this.userData = null;
    this.authorizationStatus = AuthorizationStatus.NoAuth;
  }

  get isAuth(){
    return this.authorizationStatus === AuthorizationStatus.Auth;
  }

  get isAuthUnknown(){
    return this.authorizationStatus === AuthorizationStatus.Unknown;
  }

  async checkAuth() {
    try {
      const { data } = await this.api.get<UserData>(APIRoute.Login,
        { localErrorStatuses: [StatusCodes.BAD_REQUEST] },
      );

      runInAction(() => this.setAuthenticatedUser(data));
    } catch (error) {
      removeToken();
      runInAction(() => this.setUnauthenticated());
      throw error;
    }
  }

  async login({ email, password }: AuthData) {
    try {
      const { data } = await this.api.post<UserData>(
        APIRoute.Login,
        { email, password },
        {
          localErrorStatuses: [
            StatusCodes.UNAUTHORIZED,
            StatusCodes.BAD_REQUEST,
          ],
        },
      );
      saveToken(data.token);
      runInAction(() => this.setAuthenticatedUser(data));
    } catch (error) {
      if(isAxiosError<{details?: {messages?: string[]}[]}>(error)){
        const message = error.response?.data?.details?.[0]?.messages?.[0];
        if(message){
          throw message;
        }
      }
      throw error;
    }
  }

  async logout() {
    await this.api.delete(APIRoute.Logout);
    removeToken();
    runInAction(() => this.setUnauthenticated());
  }
}
