import React, { useEffect, useState } from 'react';
import { ConfigProvider, Empty, Input, message, Spin, Table, Tag } from 'antd';
import { ColumnsType } from 'antd/es/table';

import { Pokemon, useGetPokemons } from 'src/hooks/useGetPokemons';
import { tss } from '../tss';

import { SearchOutlined } from '@ant-design/icons';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ViewPokemonDetailModal } from './ViewPokemonDetailModal';

export const PokemonListPage = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isViewPokemonDetailsOpen, setIsViewPokemonDetailsOpen] = useState<boolean>(false);
  const { data, loading, error } = useGetPokemons();
  const { pokemonId } = useParams();
  const { pathname } = useLocation();
  const { classes } = useStyles();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && error !== undefined) {
      message.error('An error occurred fetching pokemon details'); // user friendly error messages, devs can console log to see real error
    }
  }, [error, loading]);

  useEffect(() => {
    if (pokemonId !== undefined) {
      setIsViewPokemonDetailsOpen(true);
    }
    if (pathname === '/list/detail') {
      // handle incomplete route
      navigate('/list');
    }
  }, [navigate, pathname, pokemonId]);

  const onRowClick = (selectedPokemon: Pokemon) => {
    navigate(`detail/${selectedPokemon.id}`);
    setIsViewPokemonDetailsOpen(true);
  };

  const handleCancel = () => {
    setIsViewPokemonDetailsOpen((prev) => !prev);
  };

  const columns: ColumnsType<Pokemon> = [
    {
      key: 'id',
      dataIndex: 'id',
      title: 'ID',
      width: 50,
      render: (id) => (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- not sure how to avoid this one, wouldn't want a user to accidentally open the modal when trying to highlight the id
        <span className={classes.pokemonId} onClick={(e) => e.stopPropagation()}>
          {id}
        </span>
      ),
    },
    {
      key: 'name',
      dataIndex: 'name',
      title: 'Name',
      width: 150,
      render: (name) => <div>{name}</div>,
    },
    {
      key: 'types',
      dataIndex: 'types',
      title: 'Type(s)',
      width: 180,
      render: (types: Pokemon['types']) =>
        types?.map((type) => (
          <Tag key={type} className={classes.typeTag} onClick={(e) => e.stopPropagation()}>
            {type}
          </Tag>
        )), // if there existed more types than 2-3 types for this data set, would have implemented a popover listing the rest of the types
    },
    {
      key: 'sprite',
      dataIndex: 'sprite',
      title: 'Sprite',
      width: 100,
      render: (sprite, pokemon) => (
        <img className={classes.sprite} src={sprite} alt={`${pokemon.name} sprite`} />
      ),
    },
  ];

  return (
    <div className={classes.root}>
      {loading && (
        <div className={classes.loadingScreen}>
          <Spin size="large" />
          <div>Fetching pokemon from Pokedex...</div>
        </div>
      )}
      {!loading && data ? (
        <ConfigProvider
          theme={{
            components: { Table: { rowHoverBg: '#d9d9d9' } },
          }}
        >
          <div className={classes.searchbarWrapper}>
            <Input // on key down filtering as creative design choice, could go on click filtering to reduce the rerender count if needed for client side filtering
              suffix={<SearchOutlined />}
              className={classes.searchbar}
              size="large"
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Pokemon"
              allowClear
            />
          </div>

          <Table
            className={classes.table}
            // scroll={{ y: 400 }} opted to not use this as responsiveness is decreased since antd tables get buggy when both scroll.x and scroll.y are provided.
            size="small"
            columns={columns}
            rowKey={(pokemon) => pokemon.id}
            locale={{ emptyText: <Empty description="No Pokemon found" /> }}
            dataSource={data.filter((pokemon) =>
              pokemon.name.toLowerCase().includes(searchQuery.toLowerCase()),
            )}
            // would have used the default pagination but couldn't find design tokens that changed the background colors for ellipsis and prev/next buttons to be visible without hovering given provided bg color
            pagination={{ pageSize: 151, position: ['none'] }}
            onRow={(pokemon) => ({ onClick: () => onRowClick(pokemon) })}
            rowClassName={classes.rowCursor}
          />

          {pokemonId && (
            <ViewPokemonDetailModal
              open={isViewPokemonDetailsOpen}
              onClose={handleCancel}
              pokemonId={pokemonId}
            />
          )}
        </ConfigProvider>
      ) : (
        !loading && (
          <Empty styles={{ description: { color: '#ffffff' } }} description="An error occured" />
        )
      )}
    </div>
  );
};

const useStyles = tss.create(({ theme }) => ({
  root: {
    color: theme.color.text.primary,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
  },
  table: { maxWidthP: 800 },
  loadingScreen: {
    display: 'flex',
    justifyContent: 'center',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 5,
    marginTop: '100px',
  },
  rowCursor: { cursor: 'pointer' },
  searchbar: { maxWidth: 400 },
  searchbarWrapper: {
    paddingBottom: '5px',
    display: 'flex',
    justifyContent: 'center',
    width: '100%',
  },
  typeTag: { cursor: 'default' },
  pokemonId: { cursor: 'default' },
  sprite: { height: 60, width: 60 },
  modalHeader: { fontSize: '20px', fontWeight: 'bold' },
}));
