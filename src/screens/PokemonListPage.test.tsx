import React from 'react';
import { act, render } from 'src/test-utils';
import { PokemonListPage } from './PokemonListPage';
import { useNavigate } from 'react-router-dom';

jest.mock('src/hooks/useGetPokemons', () => ({
  useGetPokemons: jest.fn().mockReturnValue({
    data: [
      { id: '1', name: 'Bulbasaur' },
      { id: '4', name: 'Charmander' },
    ],
  }),
  useGetPokemonDetail: jest.fn().mockReturnValue({ data: [] }),
}));
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
  useLocation: jest.fn().mockReturnValue({ pathname: '' }),
}));

describe('PokemonListPage', () => {
  test('it renders', () => {
    const { getByText } = render(<PokemonListPage />);
    getByText('Bulbasaur');
  });
  test('clicking on a pokemon calls navigate', async () => {
    const mockNavigate = jest.fn();
    (useNavigate as jest.Mock).mockReturnValue(mockNavigate);
    const { getByText, user } = render(<PokemonListPage />);

    await act(async () => {
      await user.click(getByText('Bulbasaur'));
    });

    expect(mockNavigate).toHaveBeenCalledWith('detail/1');
  });
  test('typing in the search bar filters the results', async () => {
    const { getByText, queryByText, getByRole, user } = render(<PokemonListPage />);

    expect(await getByText('Bulbasaur')).toBeInTheDocument();
    expect(await getByText('Charmander')).toBeInTheDocument();

    const searchbar = getByRole('textbox');
    await act(async () => {
      await user.click(searchbar);
      await user.type(searchbar, 'C');
    });

    expect(await getByText('Charmander')).toBeInTheDocument();
    expect(await queryByText('Bulbasaur')).not.toBeInTheDocument();
  });
});
