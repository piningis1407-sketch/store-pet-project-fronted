
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext';
import { useCart } from '../../features/cart/context/CartContext';
import './header.css';

export function Header() {
    const {
        isAuthenticated,
        isLoading,
        userName,
        userRole,
        logout,
    } = useAuth();

    const { totalItems } = useCart();

    const [search, setSearch] = useState('');
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        setSearch(params.get('search') ?? '');
    }, [location.search]);

    function handleSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const value = search.trim();

        if (!value) {
            navigate('/products');
            return;
        }

        navigate(`/products?search=${encodeURIComponent(value)}`);
    }

    function openCatalog() {
        setSearch('');
        navigate('/products');
    }

    return (
        <header className="site-header">
            <Link to="/products" className="site-header__logo">
                Wood <span>&amp;</span> Resin
            </Link>

            <form
                className="site-header__search"
                role="search"
                onSubmit={handleSearch}
            >
                <input
                    type="search"
                    aria-label="Поиск товаров"
                    placeholder="Найти товар..."
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                />

                <button type="submit">Найти</button>
            </form>

            <nav
                className="site-header__nav"
                aria-label="Основная навигация"
            >
                <button type="button" onClick={openCatalog}>
                    Каталог
                </button>

                <Link
                    to="/custom-design"
                    className="site-header__design"
                >
                    AI DESIGN
                </Link>

                {!isLoading && (!isAuthenticated || userRole !== 'ADMIN') && (
                    <Link
                        to="/cart"
                        className="site-header__cart"
                        aria-label={`Корзина, товаров: ${totalItems}`}
                        title="Корзина"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <circle cx="9" cy="21" r="1" />
                            <circle cx="19" cy="21" r="1" />
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                        </svg>

                        {totalItems > 0 && (
                            <span className="site-header__cart-count">
                                {totalItems}
                            </span>
                        )}
                    </Link>
                )}

                {!isLoading && isAuthenticated && userRole !== 'ADMIN' && (
                    <Link to="/orders" className="site-header__orders">
                        Мои заказы
                    </Link>
                )}

                {!isLoading && (
                    isAuthenticated ? (
                        <>
                            {userRole === 'ADMIN' && (
                                <Link to="/admin" className="site-header__admin">
                                    Администрирование
                                </Link>
                            )}

                            <div
                                className="site-header__user"
                                aria-label={
                                    userName
                                        ? `Пользователь: ${userName}`
                                        : 'Пользователь'
                                }
                            >
                                <span
                                    className="site-header__avatar"
                                    aria-hidden="true"
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <circle cx="12" cy="8" r="4" />
                                        <path d="M4 21a8 8 0 0 1 16 0" />
                                    </svg>
                                </span>

                                {userName && (
                                    <span className="site-header__user-name">
                                        {userName}
                                    </span>
                                )}
                            </div>

                            <button
                                type="button"
                                className="site-header__logout"
                                aria-label="Выйти"
                                title="Выйти"
                                onClick={() => void logout()}
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M10 17l5-5-5-5" />
                                    <path d="M15 12H3" />
                                    <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
                                </svg>
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Войти</Link>

                            <Link
                                to="/register"
                                className="site-header__register"
                            >
                                Регистрация
                            </Link>
                        </>
                    )
                )}
            </nav>
        </header>
    );
}