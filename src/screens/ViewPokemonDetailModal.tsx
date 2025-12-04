import React, { useEffect, useMemo } from 'react';
import { Button, Empty, message, Modal, Spin } from 'antd';

import { useNavigate } from 'react-router-dom';
import { useGetPokemonDetail } from 'src/hooks/useGetPokemons';
import { tss } from 'tss-react';

interface PokemonDetailModalProps {
  open: boolean;
  onClose: () => void;
  pokemonId: string | undefined;
}

export const ViewPokemonDetailModal = ({ open, onClose, pokemonId }: PokemonDetailModalProps) => {
  const { classes } = useStyles();
  const { data, loading, error } = useGetPokemonDetail(pokemonId);
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && error !== undefined) {
      message.error('An error occurred listing pokémon details'); // user friendly error messages, devs can console log to see real error
    }
  }, [data, error, loading]);

  const formatStatName = (name: string) => {
    // typically would have this handled in the backend rather than having to do it per render on the frontend
    if (name === 'hp') {
      return 'HP';
    }
    if (name === 'special-attack') {
      return 'Special attack';
    }
    if (name === 'special-defense') {
      return 'Special defence';
    }
    const firstLetter = name.at(0);
    if (firstLetter !== undefined) {
      return `${firstLetter.toUpperCase() + name.slice(1)}`;
    }
    return name;
  };

  const formattedStats = useMemo(() => {
    if (data && data.stats.length !== 0) {
      const updatedStats = data.stats.map((stat) => ({
        ...stat,
        name: formatStatName(stat.name),
      }));
      return updatedStats;
    }
    return [];
  }, [data]);

  return (
    <Modal
      width={360}
      open={open}
      styles={{ content: { height: 400 }, body: { height: '90%' } }}
      afterClose={() => {
        navigate('/list');
      }}
      footer={
        <Button type="primary" onClick={onClose}>
          Close
        </Button>
      }
      onCancel={onClose}
    >
      {loading && (
        <div className={classes.loadingScreen}>
          <Spin size="large" />
          <div>Fetching pokémon details...</div>
        </div>
      )}
      {!loading && data ? (
        <div>
          <div className={classes.modalHeader}>{data?.name}</div>
          <div className={classes.spriteWrapper}>
            <img className={classes.sprite} src={data?.sprite} alt="pokémon sprite" />
          </div>
          <div className={classes.info}>
            <div>
              {formattedStats.map((stat) => (
                <div key={stat.name}>
                  {stat.name}: {stat.base_stat}
                </div>
              ))}
            </div>
            <div>
              <div>Height: {data.height / 10} metres</div>
              <div>Weight: {data.weight} lbs.</div>
              <div>Capture chance: {data.captureChance}%</div>
            </div>
          </div>
        </div>
      ) : (
        !loading && (
          <div className={classes.noDataWrapper}>
            <Empty description="No pokémon data found" />
          </div>
        )
      )}
    </Modal>
  );
};
const useStyles = tss.create(() => ({
  loadingScreen: {
    display: 'flex',
    justifyContent: 'center',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 5,
    height: '100%',
  },
  info: { fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' },
  spriteWrapper: { display: 'flex', justifyContent: 'center', width: '100%' },
  noDataWrapper: {
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sprite: { height: 150, width: 150 },
  modalHeader: { fontSize: '24px', fontWeight: 'bold' },
}));
