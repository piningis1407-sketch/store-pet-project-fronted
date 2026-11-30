import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    getUserCustomDesigns,
    getCustomDesignImage,
} from '../../custom-design/api/customDesignApi';
import type { CustomDesignResponse } from '../../custom-design/types/customDesign';
import { getUserOrders } from '../api/ordersApi';
import type { Order, OrderStatus } from '../types/order';
import { getRussianErrorMessage } from '../../../shared/api/errorMessages';

import '../OrdersPage.css';

const priceFormatter = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short',
});

const statusLabels: Record<OrderStatus, string> = {
    NEW: 'Новый',
    CONFIRMED: 'Подтверждён',
    PROCESSING: 'В обработке',
    SHIPPED: 'Отправлен',
    COMPLETED: 'Завершён',
    CANCELLED: 'Отменён',
};

const designStatusLabels: Record<CustomDesignResponse['status'], string> = {
    GENERATED: 'Сгенерирован',
    SUBMITTED: 'На рассмотрении',
    APPROVED: 'Одобрен',
    REJECTED: 'Отклонён',
    ADDED_TO_CATALOG: 'Добавлен в каталог',
};

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [designs, setDesigns] = useState<CustomDesignResponse[]>([]);
    const [designsError, setDesignsError] = useState<string | null>(null);
    const [designImages, setDesignImages] = useState<Record<number, string>>({});

    useEffect(() => {
        const loadOrders = async () => {
            try {
                setError(null);
                const data = await getUserOrders();
                setOrders(data);
            } catch (err) {
                setError(getRussianErrorMessage(err));
            } finally {
                setLoading(false);
            }
        };

        const loadDesigns = async () => {
            try {
                setDesignsError(null);
                const designsData = await getUserCustomDesigns();
                setDesigns(designsData);
            } catch (err) {
                setDesignsError(getRussianErrorMessage(err));
            }
        };

        void loadOrders();
        void loadDesigns();
    }, []);

    useEffect(() => {
        let cancelled = false;
        const objectUrls: string[] = [];

        const loadImages = async () => {
            const results = await Promise.all(
                designs
                    .filter(design => design.imageUrl)
                    .map(async design => {
                        try {
                            const blob = await getCustomDesignImage(design.id);
                            const imageUrl = URL.createObjectURL(blob);

                            objectUrls.push(imageUrl);

                            return [design.id, imageUrl] as const;
                        } catch {
                            return null;
                        }
                    }),
            );

            if (!cancelled) {
                setDesignImages(
                    Object.fromEntries(
                        results.filter(
                            (result): result is readonly [number, string] =>
                                result !== null,
                        ),
                    ),
                );
            }
        };

        void loadImages();

        return () => {
            cancelled = true;
            objectUrls.forEach(url => URL.revokeObjectURL(url));
        };
    }, [designs]);

    if (loading) {
        return (
            <main className="orders-page">
                <p>Загрузка заказов...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="orders-page">
                <h1 className="orders-page__title">Мои заказы</h1>
                <p className="orders-page__error">{error}</p>
            </main>
        );
    }

    return (
        <main className="orders-page">
            <section className="custom-designs-section">
                <h1>Мои проекты AI Design</h1>

                {designsError && (
                    <p className="orders-page__error">{designsError}</p>
                )}

                {!designsError && designs.length === 0 && (
                    <p>У вас пока нет проектов.</p>
                )}

                {designs.length > 0 && (
                    <div className="custom-designs-list">
                        {designs.map(design => (
                            <article
                                className={`order-card custom-design-card ${
                                    designImages[design.id] ? '' : 'custom-design-card--without-image'
                                }`}
                                key={design.id}
                            >
                                {designImages[design.id] && (
                                    <img
                                        src={designImages[design.id]}
                                        alt={`Изображение проекта №${design.id}`}
                                        className="custom-design-card__image"
                                    />
                                )}

                                <div className="custom-design-card__info">
                                    <div className="order-card__header">
                                        <h2>Проект №{design.id}</h2>

                                        <span className={`order-card__status order-card__status--${design.status.toLowerCase()}`}>
                                            {designStatusLabels[design.status]}
                                        </span>
                                    </div>

                                    <p>Категория: {design.categoryName}</p>

                                    <p>
                                        Предварительная стоимость:{' '}
                                        {priceFormatter.format(design.estimatedPrice)}
                                    </p>

                                    {design.adminComment && (
                                        <p className="custom-design-card__admin-comment">
                                            Комментарий администратора: {design.adminComment}
                                        </p>
                                    )}

                                    <p className="order-card__date">
                                        Дата: {dateFormatter.format(new Date(design.createdAt))}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
            <h1 className="orders-page__title">Мои заказы</h1>
            {orders.length === 0 ? (
                <section className="orders-page__empty">
                    <p>У вас пока нет заказов.</p>
                    <Link to="/products">
                        Перейти в каталог
                    </Link>
                </section>
            ) : (
                <div className="orders-list">
                    {orders.map(order => (
                        <article className="order-card" key={order.id}>
                            <div className="order-card__header">
                                <h2>Заказ №{order.id}</h2>

                                <span className={`order-card__status order-card__status--${order.status.toLowerCase()}`}>
                                    {statusLabels[order.status]}
                                </span>
                            </div>

                            <p className="order-card__date">
                                Дата: {dateFormatter.format(new Date(order.createdAt))}
                            </p>

                            <p>
                                Товаров: {order.items.reduce(
                                (sum, item) => sum + item.quantity,
                                0,
                            )}
                            </p>

                            <p className="order-card__total">
                                Сумма: {priceFormatter.format(order.totalPrice)}
                            </p>

                            <Link
                                to={`/orders/${order.id}`}
                                className="order-card__link"
                            >
                                Подробнее о заказе
                            </Link>
                        </article>
                    ))}
                </div>
            )}
        </main>
    );
}