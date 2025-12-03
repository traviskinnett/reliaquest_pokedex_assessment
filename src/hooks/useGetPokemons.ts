import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';

export interface Pokemon {
  id: string;
  name: string;
  types?: string[];
  sprite?: string;
}

interface GetPokemonsResponse {
  id: string;
  name: string;
  pokemonspecy: { pokemonspeciesnames: Array<{ name: string }> };
  pokemontypes: Array<{ type: { typenames: Array<{ name: string }> } }>;
  pokemonsprites: Array<{ sprites: string }>;
}

interface GetPokemonDetailResponse {
  id: string;
  pokemonspecy: { pokemonspeciesnames: Array<{ name: string }>; capture_rate: number };
  pokemontypes: Array<{ type: { typenames: Array<{ name: string }> } }>;
  pokemonsprites: Array<{ sprites: string }>;
  weight: number;
  height: number;
  pokemonstats: Array<{ base_stat: number; stat: { name: string } }>;
}

export interface PokemonDetail extends Pokemon {
  weight: number;
  height: number;
  captureChance: number;
  stats: Array<{ base_stat: number; name: string }>;
}

export const GET_POKEMONS = gql`
  query GetPokemons($search: String) {
    pokemon(
      limit: 151
      order_by: { id: asc }
      where: {
        pokemonspecy: {
          pokemonspeciesnames: { language: { name: { _eq: "en" } }, name: { _regex: $search } }
        }
      }
    ) {
      id
      pokemonspecy {
        pokemonspeciesnames(where: { language: { name: { _eq: "en" } } }) {
          name
        }
      }
      pokemonsprites {
        sprites(path: "other.official-artwork.front_default")
      }
      pokemontypes {
        type {
          typenames(where: { language: { name: { _eq: "en" } } }) {
            name
          }
        }
      }
    }
  }
`;

// all calls to this were made with a id of type string but the query only worked when changing the provided String! to Int. "variable 'id' is declared as 'String!', but used where 'Int' is expected"
export const GET_POKEMON_DETAILS = gql`
  query GetPokemonDetails($id: Int) {
    pokemon(where: { id: { _eq: $id } }) {
      id
      pokemonspecy {
        pokemonspeciesnames(where: { language: { name: { _eq: "en" } } }) {
          name
        }
        capture_rate
      }
      pokemonsprites {
        sprites(path: "other.official-artwork.front_default")
      }
      pokemontypes {
        type {
          typenames(where: { language: { name: { _eq: "en" } } }) {
            name
          }
        }
      }
      weight
      height
      pokemonstats {
        base_stat
        stat {
          name
        }
      }
    }
  }
`;

export const useGetPokemonDetail = (
  id: string | undefined,
): {
  data: PokemonDetail | undefined;
  loading: boolean;
  error: useQuery.Result['error'];
} => {
  const { data, loading, error } = useQuery<{ pokemon: GetPokemonDetailResponse[] }>(
    GET_POKEMON_DETAILS,
    {
      variables: { id },
      skip: id === undefined,
    },
  );

  return {
    data: data?.pokemon
      ? {
          id: data.pokemon[0].id,
          sprite: data.pokemon[0].pokemonsprites[0].sprites,
          name: data.pokemon[0].pokemonspecy.pokemonspeciesnames[0].name,
          captureChance: data.pokemon[0].pokemonspecy.capture_rate,
          weight: data.pokemon[0].weight,
          height: data.pokemon[0].height,
          stats: data.pokemon[0].pokemonstats.map((pokemonStat) => ({
            base_stat: pokemonStat.base_stat,
            name: pokemonStat.stat.name,
          })),
        }
      : undefined,
    loading,
    error,
  };
};

// Search should be done client-side for the mid-level assessment. Uncomment for the senior assessment.
export const useGetPokemons = (/* search?: string */): {
  data: Pokemon[];
  loading: boolean;
  error: useQuery.Result['error'];
} => {
  const { data, loading, error } = useQuery<{ pokemon: GetPokemonsResponse[] }>(GET_POKEMONS, {
    variables: {
      search: '', // `.*${search}.*`,
    },
  });

  return {
    data:
      data?.pokemon?.map(
        (p: GetPokemonsResponse): Pokemon => ({
          id: p.id,
          name: p.pokemonspecy.pokemonspeciesnames[0].name,
          types: p.pokemontypes.map((pokemonType) => pokemonType.type.typenames[0].name),
          sprite: p.pokemonsprites[0].sprites,
        }),
      ) ?? [],
    loading,
    error,
  };
};
