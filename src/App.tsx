import { BrowserRouter, Routes, Route, Link, useParams, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import filmsData from "./data/films.json";
import { useFilmStore } from "./store/useFilmStore";
import type { CSSProperties, ReactNode } from "react";

type Film = {
    id: number;
    title: string;
    year: number;
    director: string;
    genre: string[];
    studio: string;
    runtime: number;
    country: string;
    rating: number;
    votes: number;
    color: string;
    description: string;
    poster: string;
};

const films: Film[] = filmsData as Film[];

function AppLayout({ children }: { children: ReactNode }) {
    return (
        <div style={layoutStyle}>
            <div style={containerStyle}>
                <header style={headerStyle}>
                    <nav style={{ display: "flex", gap: 12, marginTop: 18, flexWrap: "wrap" }}>
                        <NavButton to="/">Главная</NavButton>
                        <NavButton to="/catalog">Каталог</NavButton>
                        <NavButton to="/analytics">Аналитика</NavButton>
                        <NavButton to="/favorites">Избранное</NavButton>
                    </nav>
                </header>

                {children}
            </div>
        </div>
    );
}

function NavButton({ to, children }: { to: string; children: ReactNode }) {
    return (
        <Link to={to} style={navButtonStyle}>
            {children}
        </Link>
    );
}

function PageWrapper({ children }: { children: ReactNode }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
        >
            {children}
        </motion.div>
    );
}

function StatCard({
                      title,
                      value,
                      subtitle,
                  }: {
    title: string;
    value: string | number;
    subtitle: string;
}) {
    return (
        <div style={statCardStyle}>
            <div style={{ color: "#cbd5e1", fontSize: 14 }}>{title}</div>
            <div style={{ fontSize: 30, fontWeight: "bold", marginTop: 8 }}>{value}</div>
            <div style={{ color: "#94a3b8", fontSize: 14, marginTop: 6 }}>{subtitle}</div>
        </div>
    );
}

function Home() {
    const averageRating = (films.reduce((sum, film) => sum + film.rating, 0) / films.length).toFixed(1);
    const averageRuntime = Math.round(films.reduce((sum, film) => sum + film.runtime, 0) / films.length);
    const decadeCount = new Set(films.map((film) => `${Math.floor(film.year / 10) * 10}`)).size;

    return (
        <AppLayout>
            <PageWrapper>
                <div style={statsGridStyle}>
                    <StatCard title="Всего фильмов" value={films.length} subtitle="Реальные фильмы СССР" />
                    <StatCard title="Средний рейтинг" value={averageRating} subtitle="По текущему набору данных" />
                    <StatCard title="Средняя длительность" value={`${averageRuntime} мин`} subtitle="Средний хронометраж" />
                    <StatCard title="Десятилетий" value={decadeCount} subtitle="Фильмы из разных эпох" />
                </div>
            </PageWrapper>
        </AppLayout>
    );
}

function Catalog() {
    const {
        search,
        genre,
        decade,
        favorites,
        sortBy,
        setSearch,
        setGenre,
        setDecade,
        setSortBy,
        toggleFavorite,
        clearFilters,
    } = useFilmStore();

    const genreList = ["all", ...new Set(films.flatMap((film) => film.genre))];

    const filteredFilms = [...films]
        .filter((film) => {
            const text = `${film.title} ${film.director}`.toLowerCase();
            const matchesSearch = text.includes(search.toLowerCase());
            const matchesGenre = genre === "all" ? true : film.genre.includes(genre);
            const matchesDecade = decade === "all" ? true : Math.floor(film.year / 10) * 10 === Number(decade);
            return matchesSearch && matchesGenre && matchesDecade;
        })
        .sort((a, b) => {
            if (sortBy === "rating") return b.rating - a.rating;
            if (sortBy === "year") return b.year - a.year;
            if (sortBy === "title") return a.title.localeCompare(b.title, "ru");
            return 0;
        });

    return (
        <AppLayout>
            <PageWrapper>
                <section style={sectionStyle}>
                    <h2 style={sectionTitleStyle}>Каталог фильмов</h2>

                    <div style={filtersGridStyle}>
                        <input
                            type="text"
                            placeholder="Поиск по названию или режиссёру"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={inputStyle}
                        />

                        <select value={genre} onChange={(e) => setGenre(e.target.value)} style={inputStyle}>
                            {genreList.map((item) => (
                                <option key={item} value={item}>
                                    {item === "all" ? "Все жанры" : item}
                                </option>
                            ))}
                        </select>

                        <select value={decade} onChange={(e) => setDecade(e.target.value)} style={inputStyle}>
                            <option value="all">Все годы</option>
                            <option value="1920">1920-е</option>
                            <option value="1930">1930-е</option>
                            <option value="1950">1950-е</option>
                            <option value="1960">1960-е</option>
                            <option value="1970">1970-е</option>
                            <option value="1980">1980-е</option>
                        </select>

                        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={inputStyle}>
                            <option value="rating">По рейтингу</option>
                            <option value="year">По году</option>
                            <option value="title">По названию</option>
                        </select>

                        <button onClick={clearFilters} style={buttonStyle}>
                            Сброс
                        </button>
                    </div>

                    <p style={{ color: "#94a3b8", marginBottom: 20 }}>Найдено фильмов: {filteredFilms.length}</p>

                    <div style={cardsGridStyle}>
                        {filteredFilms.map((film) => (
                            <motion.div
                                key={film.id}
                                whileHover={{ y: -5, scale: 1.01 }}
                                transition={{ duration: 0.2 }}
                                style={cardStyle}
                            >
                                <img
                                    src={film.poster}
                                    alt={film.title}
                                    style={{
                                        width: "100%",
                                        height: 220,
                                        objectFit: "cover",
                                        borderRadius: 14,
                                        marginBottom: 12,
                                        border: "1px solid rgba(255,255,255,0.08)",
                                    }}
                                />

                                <h3 style={{ marginTop: 10, marginBottom: 8 }}>{film.title}</h3>
                                <p style={mutedStyle}>
                                    {film.year} • {film.director}
                                </p>
                                <p style={mutedStyle}>Жанры: {film.genre.join(", ")}</p>
                                <p style={{ color: "#e2e8f0", minHeight: 72 }}>{film.description}</p>

                                <div style={{ display: "flex", justifyContent: "space-between", margin: "12px 0" }}>
                                    <span style={badgeStyle}>⭐ {film.rating}</span>
                                    <span style={badgeStyle}>{film.runtime} мин</span>
                                </div>

                                <div style={{ display: "flex", gap: 10 }}>
                                    <Link
                                        to={`/film/${film.id}`}
                                        style={{ ...buttonStyle, textDecoration: "none", textAlign: "center", flex: 1 }}
                                    >
                                        Подробнее
                                    </Link>
                                    <button onClick={() => toggleFavorite(film.id)} style={{ ...buttonStyle, flex: 1 }}>
                                        {favorites.includes(film.id) ? "Убрать" : "В избранное"}
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>
            </PageWrapper>
        </AppLayout>
    );
}

function FilmPage() {
    const { id } = useParams<{ id: string }>();
    const toggleFavorite = useFilmStore((state) => state.toggleFavorite);
    const favorites = useFilmStore((state) => state.favorites);
    const film = films.find((item) => item.id === Number(id));

    if (!film) {
        return (
            <AppLayout>
                <PageWrapper>
                    <section style={sectionStyle}>
                        <h2>Фильм не найден</h2>
                    </section>
                </PageWrapper>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <PageWrapper>
                <section style={sectionStyle}>
                    <div style={filmPageGridStyle}>
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.35 }}
                            style={posterBoxStyle}
                        >
                            <img
                                src={film.poster}
                                alt={film.title}
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                    borderRadius: 20,
                                }}
                            />
                        </motion.div>

                        <div>
                            <h2 style={{ fontSize: 34, marginTop: 0 }}>{film.title}</h2>
                            <p style={mutedStyle}>
                                {film.year} • {film.director} • {film.studio}
                            </p>
                            <p style={{ lineHeight: 1.7, color: "#e2e8f0" }}>{film.description}</p>

                            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "16px 0" }}>
                                {film.genre.map((item) => (
                                    <span key={item} style={badgeStyle}>
                                        {item}
                                    </span>
                                ))}
                            </div>

                            <div style={infoGridStyle}>
                                <InfoBox label="Рейтинг" value={film.rating} />
                                <InfoBox label="Голоса" value={film.votes.toLocaleString("ru-RU")} />
                                <InfoBox label="Длительность" value={`${film.runtime} мин`} />
                                <InfoBox label="Формат" value={film.color} />
                                <InfoBox label="Страна" value={film.country} />
                                <InfoBox label="Студия" value={film.studio} />
                            </div>

                            <div style={{ marginTop: 20, display: "flex", gap: 12 }}>
                                <Link to="/catalog" style={{ ...buttonStyle, textDecoration: "none" }}>
                                    Назад в каталог
                                </Link>
                                <button onClick={() => toggleFavorite(film.id)} style={buttonStyle}>
                                    {favorites.includes(film.id) ? "Убрать из избранного" : "Добавить в избранное"}
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
            </PageWrapper>
        </AppLayout>
    );
}

function Analytics() {
    const byDecade: Record<string, number> = {};
    const byDirector: Record<string, number> = {};

    films.forEach((film) => {
        const decade = `${Math.floor(film.year / 10) * 10}-е`;
        byDecade[decade] = (byDecade[decade] || 0) + 1;
        byDirector[film.director] = (byDirector[film.director] || 0) + 1;
    });

    const decadeList = Object.entries(byDecade).sort();
    const directorList = Object.entries(byDirector)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);

    return (
        <AppLayout>
            <PageWrapper>
                <div style={analyticsGridStyle}>
                    <section style={sectionStyle}>
                        <h2 style={sectionTitleStyle}>Фильмы по десятилетиям</h2>
                        {decadeList.map(([decade, count]) => (
                            <div key={decade} style={{ marginBottom: 14 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                    <span>{decade}</span>
                                    <span style={{ color: "#94a3b8" }}>{count}</span>
                                </div>
                                <div style={{ background: "#334155", borderRadius: 999, height: 10 }}>
                                    <div
                                        style={{
                                            width: `${(count / films.length) * 100}%`,
                                            background: "linear-gradient(90deg, #60a5fa, #2563eb)",
                                            height: "100%",
                                            borderRadius: 999,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </section>

                    <section style={sectionStyle}>
                        <h2 style={sectionTitleStyle}>Режиссёры в наборе данных</h2>
                        {directorList.map(([director, count]) => (
                            <div key={director} style={listItemStyle}>
                                <span>{director}</span>
                                <span style={badgeStyle}>{count}</span>
                            </div>
                        ))}
                    </section>
                </div>
            </PageWrapper>
        </AppLayout>
    );
}

function InfoBox({ label, value }: { label: string; value: string | number }) {
    return (
        <div style={infoBoxStyle}>
            <div style={{ color: "#94a3b8", fontSize: 14 }}>{label}</div>
            <div style={{ fontSize: 18, fontWeight: "bold", marginTop: 5 }}>{value}</div>
        </div>
    );
}

function Favorites() {
    const favorites = useFilmStore((state) => state.favorites);
    const favoriteFilms = films.filter((film) => favorites.includes(film.id));

    return (
        <AppLayout>
            <PageWrapper>
                <section style={sectionStyle}>
                    <h2 style={sectionTitleStyle}>Избранные фильмы</h2>
                    {favoriteFilms.length === 0 ? (
                        <p style={mutedStyle}>Пока список пуст. Добавь фильмы из каталога.</p>
                    ) : (
                        <div style={cardsGridStyle}>
                            {favoriteFilms.map((film) => (
                                <motion.div key={film.id} whileHover={{ y: -4 }} style={cardStyle}>
                                    <img
                                        src={film.poster}
                                        alt={film.title}
                                        style={{
                                            width: "100%",
                                            height: 200,
                                            objectFit: "cover",
                                            borderRadius: 14,
                                            marginBottom: 12,
                                            border: "1px solid rgba(255,255,255,0.08)",
                                        }}
                                    />

                                    <h3>{film.title}</h3>
                                    <p style={mutedStyle}>
                                        {film.year} • {film.director}
                                    </p>
                                    <p style={mutedStyle}>Рейтинг: {film.rating}</p>
                                    <Link
                                        to={`/film/${film.id}`}
                                        style={{ ...buttonStyle, textDecoration: "none", display: "inline-block", marginTop: 10 }}
                                    >
                                        Открыть
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </section>
            </PageWrapper>
        </AppLayout>
    );
}

function AnimatedRoutes() {
    const location = useLocation();

    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                <Route path="/" element={<Home />} />
                <Route path="/catalog" element={<Catalog />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/film/:id" element={<FilmPage />} />
                <Route path="/favorites" element={<Favorites />} />
            </Routes>
        </AnimatePresence>
    );
}

const layoutStyle: CSSProperties = {
    minHeight: "100vh",
    background: "linear-gradient(180deg, #0f172a, #1e293b)",
    color: "white",
    fontFamily: "Arial, sans-serif",
};

const containerStyle: CSSProperties = {
    maxWidth: 1200,
    margin: "0 auto",
    padding: 20,
};

const headerStyle: CSSProperties = {
    background: "linear-gradient(135deg, #1d4ed8, #0f172a)",
    padding: 24,
    borderRadius: 20,
    marginBottom: 24,
    boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
};

const navButtonStyle: CSSProperties = {
    color: "white",
    textDecoration: "none",
    background: "rgba(255,255,255,0.12)",
    padding: "10px 16px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.15)",
};

const sectionStyle: CSSProperties = {
    background: "rgba(15,23,42,0.75)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 22,
    padding: 22,
    boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
};

const sectionTitleStyle: CSSProperties = {
    marginTop: 0,
    marginBottom: 20,
    fontSize: 26,
};

const statCardStyle: CSSProperties = {
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 18,
    padding: 20,
    boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
};

const statsGridStyle: CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 16,
    marginBottom: 24,
};

const filtersGridStyle: CSSProperties = {
    display: "grid",
    gridTemplateColumns: "2fr 1fr 1fr 1fr auto",
    gap: 12,
    marginBottom: 20,
};

const cardsGridStyle: CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: 16,
};

const analyticsGridStyle: CSSProperties = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 20,
};

const filmPageGridStyle: CSSProperties = {
    display: "grid",
    gridTemplateColumns: "220px 1fr",
    gap: 24,
};

const posterBoxStyle: CSSProperties = {
    background: "#0f172a",
    borderRadius: 20,
    overflow: "hidden",
    minHeight: 320,
    height: 320,
    border: "1px solid rgba(255,255,255,0.08)",
    boxShadow: "0 8px 18px rgba(0,0,0,0.18)",
};

const infoGridStyle: CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(180px, 1fr))",
    gap: 12,
    marginTop: 18,
};

const infoBoxStyle: CSSProperties = {
    background: "rgba(255,255,255,0.06)",
    borderRadius: 16,
    padding: 14,
    border: "1px solid rgba(255,255,255,0.08)",
};

const listItemStyle: CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "rgba(255,255,255,0.05)",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    border: "1px solid rgba(255,255,255,0.06)",
};

const badgeStyle: CSSProperties = {
    background: "rgba(96,165,250,0.15)",
    color: "#bfdbfe",
    border: "1px solid rgba(96,165,250,0.25)",
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 14,
};

const cardStyle: CSSProperties = {
    background: "rgba(255,255,255,0.06)",
    borderRadius: 20,
    padding: 18,
    border: "1px solid rgba(255,255,255,0.08)",
    boxShadow: "0 8px 18px rgba(0,0,0,0.18)",
};

const inputStyle: CSSProperties = {
    background: "#0f172a",
    color: "white",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 12,
    padding: "12px 14px",
};

const buttonStyle: CSSProperties = {
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "white",
    border: "none",
    borderRadius: 12,
    padding: "12px 16px",
    cursor: "pointer",
};

const mutedStyle: CSSProperties = {
    color: "#94a3b8",
};

function App() {
    return (
        <BrowserRouter>
            <AnimatedRoutes />
        </BrowserRouter>
    );
}

export default App;