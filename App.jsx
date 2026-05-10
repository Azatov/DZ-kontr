import React from 'react';
import {QueryClient, QueryClientProvider, useQuery} from '@tanstack/react-query';
import {BrowserRouter, Routes, Route, Link, useParams} from 'react-router-dom';
import axios from 'axios';

const queryClient = new QueryClient();

// --- СПИСОК ПОКЕМОНОВ ---
const PokemonList = () => {
    const {data, isLoading, isError, error} = useQuery({
        queryKey: ['pokemons'],
        queryFn: async () => {
            const response = await axios.get(`https://pokeapi.co/api/v2/pokemon?limit=20`);
            return response.data.results;
        },
    });

    if (isLoading) return <div style={styles.center}>Загрузка списка...</div>;
    if (isError) return <div style={styles.center}>Ошибка: {error.message}</div>;

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>Pokédex</h1>
            <div style={styles.grid}>
                {data.map((pokemon) => {
                    // Извлекаем ID из URL (например, из ".../pokemon/1/")
                    const id = pokemon.url.split('/').filter(Boolean).pop();
                    const imageUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

                    return (
                        <Link to={`/pokemon/${id}`} key={id} style={styles.link}>
                            <div style={styles.card}>
                                <img src={imageUrl} alt={pokemon.name} style={styles.image}/>
                                <p style={styles.idText}>#{id}</p>
                                <h3 style={styles.name}>{pokemon.name}</h3>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};


// --- ДЕТАЛИ ПОКЕМОНА ---
const PokemonDetails = () => {
    const {id} = useParams();

    const {data, isLoading, isError, error} = useQuery({
        queryKey: ['pokemon', id],
        queryFn: async () => {
            const response = await axios.get(`https://pokeapi.co//api/v2/pokemon/${id}`);
            return response.data;
        },
    });

    if (isLoading) return <div style={styles.center}>Загрузка данных покемона #{id}...</div>;
    if (isError) return <div style={styles.center}>Ошибка: {error.message}</div>;

    return (
        <div style={styles.container}>
            <Link to="/" style={styles.backBtn}>← Назад в список</Link>
            <div style={styles.detailCard}>
                <h1 style={styles.name}>{data.name}</h1>
                <img
                    src={data.sprites.front_default}
                    alt={data.name}
                    style={{width: '200px'}}
                />
                <div style={styles.info}>
                    <p><strong>Вес:</strong> {data.weight / 10} кг</p>
                    <p><strong>Рост:</strong> {data.height * 10} см</p>
                </div>
            </div>
        </div>
    );
};

// --- ГЛАВНЫЙ КОМПОНЕНТ ---
export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<PokemonList/>}/>
                    <Route path="/pokemon/:id" element={<PokemonDetails/>}/>
                </Routes>
            </BrowserRouter>
        </QueryClientProvider>
    );
}

// --- СТИЛИ ---
const styles = {
    container: {padding: '20px', fontFamily: 'sans-serif', maxWidth: '1000px', margin: '0 auto'},
    title: {textAlign: 'center', color: '#ff1f1f', marginBottom: '30px'},
    grid: {display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '20px'},
    card: {
        border: '1px solid #ddd',
        borderRadius: '15px',
        padding: '15px',
        textAlign: 'center',
        backgroundColor: '#fdfdfd',
        cursor: 'pointer'
    },
    link: {textDecoration: 'none', color: 'inherit'},
    image: {width: '120px', height: '120px'},
    idText: {color: '#aaa', margin: '5px 0'},
    name: {textTransform: 'capitalize'},
    center: {textAlign: 'center', marginTop: '100px', fontSize: '1.5rem'},
    backBtn: {display: 'inline-block', marginBottom: '20px', color: '#007bff'},
    detailCard: {textAlign: 'center', padding: '40px', backgroundColor: '#eee', borderRadius: '30px'},
    info: {marginTop: '20px'}
};
