import {
    BrowserRouter,
    Link,
    Route,
    Routes,
    useLocation,
    useParams,
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import * as echarts from "echarts";
import type { EChartsOption } from "echarts";
import {
    useEffect,
    useMemo,
    useRef,
    type CSSProperties,
    type ReactNode,
} from "react";
import filmsData from "./data/films.json";
import { useFilmStore } from "./store/useFilmStore";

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

type ChartCardProps = {
    title: string;
    option: EChartsOption;
    height?: number;
};

const films: Film[] = filmsData as Film[];

function AppLayout({ children }: { children: ReactNode }) {
    return (
        <div style={layoutStyle}>
            <div style={containerStyle}>
                <header style={headerStyle}>
                    <h1 style={{ margin: "0 0 18px", color: "white" }}>
                        Киноархив СССР
                    </h1>

                    <nav style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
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
    const location = useLocation();
    const isActive = location.pathname === to;

    return (
        <Link
            to={to}
            style={{
                ...navButtonStyle,
                background: isActive
                    ? "rgba(96,165,250,0.35)"
                    : "rgba(255,255,255,0.12)",
            }}
        >
            {children}
        </Link>
    );
}

function PageWrapper({ children }: { children: ReactNode }) {
    return (
        <motion.main
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.25 }}
            style={sectionStyle}
        >
            {children}
        </motion.main>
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
            <p style={{ ...mutedStyle, marginBottom: 8 }}>{title}</p>
            <strong style={{ display: "block", fontSize: 34, color: "#f8fafc" }}>
                {value}
            </strong>
            <span style={mutedStyle}>{subtitle}</span>
        </div>
    );
}

function EChart({ option, height = 360 }: { option: EChartsOption; height?: number }) {
    const chartRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const element = chartRef.current;

        if (!element) {
            return;
        }

        const chart = echarts.init(element, "dark");

        const resizeChart = () => {
            chart.resize();
        };

        window.addEventListener("resize", resizeChart);

        const observer =
            typeof ResizeObserver !== "undefined"
                ? new ResizeObserver(resizeChart)
                : undefined;

        observer?.observe(element);

        return () => {
            window.removeEventListener("resize", resizeChart);
            observer?.disconnect();
            chart.dispose();
        };
    }, []);

    useEffect(() => {
        const element = chartRef.current;

        if (!element) {
            return;
        }

        const chart = echarts.getInstanceByDom(element);
        chart?.setOption(option, true);
    }, [option]);

    return <div ref={chartRef} style={{ width: "100%", height }} />;
}

function ChartCard({ title, option, height = 360 }: ChartCardProps) {
    return (
        <div style={cardStyle}>
            <h3 style={{ marginTop: 0, marginBottom: 14, color: "#f8fafc" }}>
                {title}
            </h3>
            <EChart option={option} height={height} />
        </div>
    );
}

function Home() {
    const averageRating = (
        films.reduce((sum, film) => sum + film.rating, 0) / films.length
    ).toFixed(1);

    const averageRuntime = Math.round(
        films.reduce((sum, film) => sum + film.runtime, 0) / films.length
    );

    const decadeCount = new Set(
        films.map((film) => `${Math.floor(film.year / 10) * 10}`)
    ).size;

    return (
        <PageWrapper>
            <h2 style={sectionTitleStyle}>Главная</h2>

            <p style={heroLeadStyle}>
                Интерактивный каталог советских фильмов с фильтрами, избранным и
                аналитикой на ECharts.
            </p>

            <div style={statsGridStyle}>
                <StatCard
                    title="Фильмов в базе"
                    value={films.length}
                    subtitle="готовы к просмотру в каталоге"
                />
                <StatCard
                    title="Средний рейтинг"
                    value={averageRating}
                    subtitle="по всем фильмам"
                />
                <StatCard
                    title="Средняя длительность"
                    value={`${averageRuntime} мин`}
                    subtitle="по коллекции"
                />
                <StatCard
                    title="Десятилетий"
                    value={decadeCount}
                    subtitle="охвачено в наборе данных"
                />
            </div>

            <div style={cardStyle}>
                <h3 style={{ marginTop: 0, color: "#f8fafc" }}>Что можно сделать</h3>
                <p style={mutedStyle}>
                    Перейди в каталог, найди фильм по названию, режиссёру, жанру или году,
                    добавь понравившиеся картины в избранное и посмотри графики на
                    странице аналитики.
                </p>
            </div>
        </PageWrapper>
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

    const decadeList = [
        ...new Set(films.map((film) => String(Math.floor(film.year / 10) * 10))),
    ].sort();

    const filteredFilms = [...films]
        .filter((film) => {
            const text = `${film.title} ${film.director}`.toLowerCase();
            const matchesSearch = text.includes(search.toLowerCase());
            const matchesGenre = genre === "all" ? true : film.genre.includes(genre);
            const matchesDecade =
                decade === "all"
                    ? true
                    : String(Math.floor(film.year / 10) * 10) === decade;

            return matchesSearch && matchesGenre && matchesDecade;
        })
        .sort((a, b) => {
            if (sortBy === "rating") return b.rating - a.rating;
            if (sortBy === "year") return b.year - a.year;
            if (sortBy === "title") return a.title.localeCompare(b.title, "ru");

            return 0;
        });

    return (
        <PageWrapper>
            <h2 style={sectionTitleStyle}>Каталог фильмов</h2>

            <div style={filtersGridStyle}>
                <input
                    value={search}
                    placeholder="Поиск по названию или режиссёру"
                    onChange={(event) => setSearch(event.target.value)}
                    style={inputStyle}
                />

                <select
                    value={genre}
                    onChange={(event) => setGenre(event.target.value)}
                    style={inputStyle}
                >
                    {genreList.map((item) => (
                        <option key={item} value={item}>
                            {item === "all" ? "Все жанры" : item}
                        </option>
                    ))}
                </select>

                <select
                    value={decade}
                    onChange={(event) => setDecade(event.target.value)}
                    style={inputStyle}
                >
                    <option value="all">Все годы</option>
                    {decadeList.map((item) => (
                        <option key={item} value={item}>
                            {item}-е
                        </option>
                    ))}
                </select>

                <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    style={inputStyle}
                >
                    <option value="rating">По рейтингу</option>
                    <option value="year">По году</option>
                    <option value="title">По названию</option>
                </select>

                <button type="button" onClick={clearFilters} style={buttonStyle}>
                    Сброс
                </button>
            </div>

            <p style={{ ...mutedStyle, marginBottom: 18 }}>
                Найдено фильмов: {filteredFilms.length}
            </p>

            <div style={cardsGridStyle}>
                {filteredFilms.map((film) => (
                    <article key={film.id} style={cardStyle}>
                        <img
                            src={film.poster}
                            alt={film.title}
                            style={{
                                width: "100%",
                                height: 260,
                                objectFit: "cover",
                                borderRadius: 16,
                                marginBottom: 14,
                                background: "#020617",
                            }}
                        />

                        <h3 style={{ margin: "0 0 8px", color: "#f8fafc" }}>
                            {film.title}
                        </h3>

                        <p style={mutedStyle}>
                            {film.year} • {film.director}
                        </p>

                        <p style={{ margin: "12px 0", color: "#cbd5e1" }}>
                            Жанры: {film.genre.join(", ")}
                        </p>

                        <p style={mutedStyle}>{film.description}</p>

                        <div
                            style={{
                                display: "flex",
                                gap: 10,
                                marginTop: 16,
                                alignItems: "center",
                            }}
                        >
                            <span style={badgeStyle}>⭐ {film.rating}</span>
                            <span style={badgeStyle}>{film.runtime} мин</span>
                        </div>

                        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                            <Link
                                to={`/film/${film.id}`}
                                style={{
                                    ...buttonStyle,
                                    flex: 1,
                                    textDecoration: "none",
                                    textAlign: "center",
                                }}
                            >
                                Подробнее
                            </Link>

                            <button
                                type="button"
                                onClick={() => toggleFavorite(film.id)}
                                style={{ ...buttonStyle, flex: 1 }}
                            >
                                {favorites.includes(film.id) ? "Убрать" : "В избранное"}
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </PageWrapper>
    );
}

function FilmPage() {
    const { id } = useParams<{ id: string }>();
    const toggleFavorite = useFilmStore((state) => state.toggleFavorite);
    const favorites = useFilmStore((state) => state.favorites);

    const film = films.find((item) => item.id === Number(id));

    if (!film) {
        return (
            <PageWrapper>
                <h2 style={sectionTitleStyle}>Фильм не найден</h2>
                <Link to="/catalog" style={{ ...buttonStyle, textDecoration: "none" }}>
                    Назад в каталог
                </Link>
            </PageWrapper>
        );
    }

    return (
        <PageWrapper>
            <div style={filmPageGridStyle}>
                <div style={posterBoxStyle}>
                    <img
                        src={film.poster}
                        alt={film.title}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                </div>

                <div>
                    <h2 style={sectionTitleStyle}>{film.title}</h2>

                    <p style={mutedStyle}>
                        {film.year} • {film.director} • {film.studio}
                    </p>

                    <p style={{ margin: "18px 0", color: "#cbd5e1" }}>
                        {film.description}
                    </p>

                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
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
                        <InfoBox label="Цвет" value={film.color} />
                        <InfoBox label="Страна" value={film.country} />
                        <InfoBox label="Студия" value={film.studio} />
                    </div>

                    <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
                        <Link
                            to="/catalog"
                            style={{ ...buttonStyle, textDecoration: "none" }}
                        >
                            Назад в каталог
                        </Link>

                        <button
                            type="button"
                            onClick={() => toggleFavorite(film.id)}
                            style={buttonStyle}
                        >
                            {favorites.includes(film.id)
                                ? "Убрать из избранного"
                                : "Добавить в избранное"}
                        </button>
                    </div>
                </div>
            </div>
        </PageWrapper>
    );
}

function InfoBox({ label, value }: { label: string; value: string | number }) {
    return (
        <div style={infoBoxStyle}>
            <p style={mutedStyle}>{label}</p>
            <strong style={{ color: "#f8fafc", fontSize: 20 }}>{value}</strong>
        </div>
    );
}

function Analytics() {
    const {
        decadeList,
        directorList,
        genreList,
        ratingRuntimeList,
        colorList,
        averageRating,
        totalRuntime,
    } = useMemo(() => {
        const byDecade: Record<string, number> = {};
        const byDirector: Record<string, number> = {};
        const byGenre: Record<string, number> = {};
        const byColor: Record<string, number> = {};

        films.forEach((film) => {
            const decade = `${Math.floor(film.year / 10) * 10}-е`;

            byDecade[decade] = (byDecade[decade] || 0) + 1;
            byDirector[film.director] = (byDirector[film.director] || 0) + 1;
            byColor[film.color] = (byColor[film.color] || 0) + 1;

            film.genre.forEach((item) => {
                byGenre[item] = (byGenre[item] || 0) + 1;
            });
        });

        return {
            decadeList: Object.entries(byDecade).sort(
                ([first], [second]) => Number.parseInt(first) - Number.parseInt(second)
            ),
            directorList: Object.entries(byDirector)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 6),
            genreList: Object.entries(byGenre).sort((a, b) => b[1] - a[1]),
            colorList: Object.entries(byColor).sort((a, b) => b[1] - a[1]),
            ratingRuntimeList: films.map<[number, number, string]>((film) => [
                film.runtime,
                film.rating,
                film.title,
            ]),
            averageRating: (
                films.reduce((sum, film) => sum + film.rating, 0) / films.length
            ).toFixed(1),
            totalRuntime: films.reduce((sum, film) => sum + film.runtime, 0),
        };
    }, []);

    const decadeOption = useMemo<EChartsOption>(
        () => ({
            backgroundColor: "transparent",
            tooltip: { trigger: "axis" },
            grid: { left: 40, right: 20, top: 28, bottom: 36 },
            xAxis: {
                type: "category",
                data: decadeList.map(([decade]) => decade),
                axisLabel: { color: "#cbd5e1" },
                axisLine: { lineStyle: { color: "rgba(255,255,255,0.2)" } },
            },
            yAxis: {
                type: "value",
                axisLabel: { color: "#cbd5e1" },
                splitLine: { lineStyle: { color: "rgba(255,255,255,0.08)" } },
            },
            series: [
                {
                    name: "Фильмы",
                    type: "bar",
                    data: decadeList.map(([, count]) => count),
                    itemStyle: {
                        color: "#60a5fa",
                        borderRadius: [8, 8, 0, 0],
                    },
                },
            ],
        }),
        [decadeList]
    );

    const genreOption = useMemo<EChartsOption>(
        () => ({
            backgroundColor: "transparent",
            tooltip: { trigger: "item" },
            legend: {
                type: "scroll",
                bottom: 0,
                textStyle: { color: "#cbd5e1" },
            },
            series: [
                {
                    name: "Жанры",
                    type: "pie",
                    radius: ["42%", "70%"],
                    center: ["50%", "43%"],
                    avoidLabelOverlap: true,
                    label: { color: "#f8fafc" },
                    data: genreList.map(([name, value]) => ({ name, value })),
                },
            ],
        }),
        [genreList]
    );

    const directorOption = useMemo<EChartsOption>(
        () => ({
            backgroundColor: "transparent",
            tooltip: { trigger: "axis" },
            grid: { left: 120, right: 20, top: 20, bottom: 30 },
            xAxis: {
                type: "value",
                axisLabel: { color: "#cbd5e1" },
                splitLine: { lineStyle: { color: "rgba(255,255,255,0.08)" } },
            },
            yAxis: {
                type: "category",
                data: directorList.map(([director]) => director),
                axisLabel: { color: "#cbd5e1" },
                axisLine: { lineStyle: { color: "rgba(255,255,255,0.2)" } },
            },
            series: [
                {
                    name: "Количество фильмов",
                    type: "bar",
                    data: directorList.map(([, count]) => count),
                    itemStyle: {
                        color: "#34d399",
                        borderRadius: [0, 8, 8, 0],
                    },
                },
            ],
        }),
        [directorList]
    );

    const runtimeRatingOption = useMemo<EChartsOption>(
        () => ({
            backgroundColor: "transparent",
            tooltip: {
                trigger: "item",
                formatter: (params) => {
                    const item = Array.isArray(params) ? params[0] : params;
                    const data = item.data as [number, number, string];

                    return `${data[2]}<br/>${data[0]} мин • рейтинг ${data[1]}`;
                },
            },
            grid: { left: 46, right: 24, top: 24, bottom: 46 },
            xAxis: {
                type: "value",
                name: "Минуты",
                nameTextStyle: { color: "#cbd5e1" },
                axisLabel: { color: "#cbd5e1" },
                splitLine: { lineStyle: { color: "rgba(255,255,255,0.08)" } },
            },
            yAxis: {
                type: "value",
                name: "Рейтинг",
                min: 7,
                max: 9,
                nameTextStyle: { color: "#cbd5e1" },
                axisLabel: { color: "#cbd5e1" },
                splitLine: { lineStyle: { color: "rgba(255,255,255,0.08)" } },
            },
            series: [
                {
                    name: "Фильм",
                    type: "scatter",
                    symbolSize: 14,
                    data: ratingRuntimeList,
                    itemStyle: { color: "#f97316" },
                },
            ],
        }),
        [ratingRuntimeList]
    );

    return (
        <PageWrapper>
            <h2 style={sectionTitleStyle}>Аналитика</h2>

            <div style={statsGridStyle}>
                <StatCard
                    title="Фильмов"
                    value={films.length}
                    subtitle="в текущем наборе данных"
                />
                <StatCard
                    title="Средний рейтинг"
                    value={averageRating}
                    subtitle="по всей коллекции"
                />
                <StatCard
                    title="Общая длительность"
                    value={`${totalRuntime} мин`}
                    subtitle="если смотреть всё подряд"
                />
                <StatCard
                    title="Жанров"
                    value={genreList.length}
                    subtitle="с учётом пересечений"
                />
            </div>

            <div style={analyticsGridStyle}>
                <ChartCard
                    title="Фильмы по десятилетиям"
                    option={decadeOption}
                    height={330}
                />
                <ChartCard title="Распределение жанров" option={genreOption} height={330} />
                <ChartCard
                    title="Топ режиссёров по количеству фильмов"
                    option={directorOption}
                    height={330}
                />
                <ChartCard
                    title="Связь длительности и рейтинга"
                    option={runtimeRatingOption}
                    height={330}
                />
            </div>

            <div style={analyticsGridStyle}>
                <div style={cardStyle}>
                    <h3 style={{ marginTop: 0, color: "#f8fafc" }}>
                        Фильмы по десятилетиям
                    </h3>
                    {decadeList.map(([decade, count]) => (
                        <div key={decade} style={listItemStyle}>
                            <span>{decade}</span>
                            <strong>{count}</strong>
                        </div>
                    ))}
                </div>

                <div style={cardStyle}>
                    <h3 style={{ marginTop: 0, color: "#f8fafc" }}>Формат изображения</h3>
                    {colorList.map(([color, count]) => (
                        <div key={color} style={listItemStyle}>
                            <span>{color}</span>
                            <strong>{count}</strong>
                        </div>
                    ))}
                </div>
            </div>
        </PageWrapper>
    );
}

function Favorites() {
    const favorites = useFilmStore((state) => state.favorites);
    const favoriteFilms = films.filter((film) => favorites.includes(film.id));

    return (
        <PageWrapper>
            <h2 style={sectionTitleStyle}>Избранные фильмы</h2>

            {favoriteFilms.length === 0 ? (
                <p style={mutedStyle}>Пока список пуст. Добавь фильмы из каталога.</p>
            ) : (
                <div style={cardsGridStyle}>
                    {favoriteFilms.map((film) => (
                        <article key={film.id} style={cardStyle}>
                            <h3 style={{ margin: "0 0 8px", color: "#f8fafc" }}>
                                {film.title}
                            </h3>

                            <p style={mutedStyle}>
                                {film.year} • {film.director}
                            </p>

                            <p style={{ margin: "12px 0", color: "#cbd5e1" }}>
                                Рейтинг: {film.rating}
                            </p>

                            <Link
                                to={`/film/${film.id}`}
                                style={{ ...buttonStyle, display: "inline-block", textDecoration: "none" }}
                            >
                                Открыть
                            </Link>
                        </article>
                    ))}
                </div>
            )}
        </PageWrapper>
    );
}

function AnimatedRoutes() {
    const location = useLocation();

    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                <Route path="/" element={<Home />} />
                <Route path="/catalog" element={<Catalog />} />
                <Route path="/film/:id" element={<FilmPage />} />
                <Route path="/analytics" element={<Analytics />} />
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
    fontSize: 28,
    color: "#f8fafc",
};

const heroLeadStyle: CSSProperties = {
    marginBottom: 24,
    color: "#cbd5e1",
    fontSize: 18,
    lineHeight: 1.6,
};

const statsGridStyle: CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 16,
    marginBottom: 24,
};

const statCardStyle: CSSProperties = {
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 18,
    padding: 20,
    boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
};

const filtersGridStyle: CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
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
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: 20,
    marginBottom: 24,
};

const filmPageGridStyle: CSSProperties = {
    display: "grid",
    gridTemplateColumns: "minmax(220px, 320px) 1fr",
    gap: 24,
};

const posterBoxStyle: CSSProperties = {
    background: "#0f172a",
    borderRadius: 20,
    overflow: "hidden",
    minHeight: 320,
    height: 420,
    border: "1px solid rgba(255,255,255,0.08)",
    boxShadow: "0 8px 18px rgba(0,0,0,0.18)",
};

const infoGridStyle: CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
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
            <AppLayout>
                <AnimatedRoutes />
            </AppLayout>
        </BrowserRouter>
    );
}

export default App;