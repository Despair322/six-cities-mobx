import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { StatusCodes } from 'http-status-codes';
import { APIRoute } from '../../constants';
import { makeFakeOffer } from '../../mocks';
import { FavoritesStore } from './favorites-store';

describe('FavoritesStore', () => {
  it('reuses an in-flight favorites request', async () => {
    const api = axios.create();
    const mockApi = new MockAdapter(api);
    const favorites = [makeFakeOffer({ id: 'offer-1' })];
    mockApi.onGet(APIRoute.Favorites).reply(StatusCodes.OK, favorites);
    const store = new FavoritesStore(api, vi.fn());

    const firstRequest = store.fetchFavorites();
    const secondRequest = store.fetchFavorites();

    await expect(Promise.all([firstRequest, secondRequest])).resolves.toEqual([
      favorites,
      favorites,
    ]);
    expect(mockApi.history.get).toHaveLength(1);
    expect(store.favorites).toEqual(favorites);

    mockApi.restore();
  });
});
