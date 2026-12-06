import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
    getUserCustomDesigns,
    getCustomDesignImage,
} from '../../custom-design/api/customDesignApi';
import type { CustomDesignResponse } from '../../custom-design/types/customDesign';

import { createOrderFromCustomDesign } from '../api/ordersApi';
import type { Order } from '../types/order';

import { getRussianErrorMessage } from '../../../shared/api/errorMessages';

import '../CheckoutPage.css';

const priceFormatter = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 2,
});

export default function CustomDesignCheckoutPage() {
    const { designId: designIdParam } = useParams<{ designId: string }>();

    const designId = Number(designIdParam);

    const [design, setDesign] = useState<CustomDesignResponse | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [loadingDesign, setLoadingDesign] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [recipientName, setRecipientName] = useState('');
    const [phone, setPhone] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('');

    const [loading, setLoading] = useState(false);
    const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

    useEffect(() => {
        if (!Number.isInteger(designId) || designId <= 0) {
            setError('Некорректный идентификатор AI-проекта');
            setLoadingDesign(false);
            return;
        }

        let active = true;
        let objectUrl: string | null = null;

        const loadDesign = async () => {
            try {
                const designs = await getUserCustomDesigns();
                const currentDesign = designs.find(item => item.id === designId);

                if (!currentDesign) {
                    throw new Error('AI-проект не найден');
                }

                if (currentDesign.status !== 'APPROVED') {
                    throw new Error('AI-проект ещё не согласован для оформления заказа');
                }

                if (currentDesign.finalPrice == null) {
                    throw new Error('Для AI-проекта не указана окончательная цена');
                }

                const imageBlob = await getCustomDesignImage(designId);
                objectUrl = URL.createObjectURL(imageBlob);

                if (active) {
                    setDesign(currentDesign);
                    setImageUrl(objectUrl);
                }
            } catch (err) {
                if (active) {
                    setError(getRussianErrorMessage(err));
                }
            } finally {
                if (active) {
                    setLoadingDesign(false);
                }
            }
        };

        void loadDesign();

        return () => {
            active = false;
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [designId]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!design || loading) {
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const order = await createOrderFromCustomDesign(design.id, {
                recipientName: recipientName.trim(),
                phone: phone.trim(),
                deliveryAddress: deliveryAddress.trim(),
            });

            setCompletedOrder(order);
        } catch (err) {
            setError(getRussianErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    if (loadingDesign) {
        return (
            <main className="checkout-page">
                <p>Загрузка AI-проекта...</p>
            </main>
        );
    }

    if (completedOrder) {
        return (
            <main className="checkout-page">
                <section className="checkout-success">
                    <h1>Заказ успешно оформлен!</h1>

                    <p>Номер вашего заказа: #{completedOrder.id}</p>

                    <p>
                        Сумма заказа:{' '}
                        {priceFormatter.format(completedOrder.totalPrice)}
                    </p>

                    <p>Статус: {completedOrder.status}</p>

                    <Link to={`/orders/${completedOrder.id}`}>
                        Перейти к заказу
                    </Link>
                </section>
            </main>
        );
    }

    if (!design) {
        return (
            <main className="checkout-page">
                <h1>Оформление заказа</h1>
                <p>{error ?? 'AI-проект не найден'}</p>
                <Link to="/orders">Вернуться к заказам</Link>
            </main>
        );
    }

    return (
        <main className="checkout-page">
            <h1 className="checkout-page__title">
                Оформление заказа по AI-проекту
            </h1>

            <div className="checkout-page__content">
                <form className="checkout-form" onSubmit={handleSubmit}>
                    <h2>Данные получателя</h2>

                    <label>
                        Имя получателя
                        <input
                            type="text"
                            value={recipientName}
                            onChange={event => setRecipientName(event.target.value)}
                            maxLength={30}
                            required
                        />
                    </label>

                    <label>
                        Телефон
                        <input
                            type="tel"
                            value={phone}
                            onChange={event => setPhone(event.target.value)}
                            maxLength={30}
                            required
                        />
                    </label>

                    <label>
                        Адрес доставки
                        <textarea
                            value={deliveryAddress}
                            onChange={event => setDeliveryAddress(event.target.value)}
                            maxLength={500}
                            rows={4}
                            required
                        />
                    </label>

                    {error && (
                        <p className="checkout-form__error">{error}</p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? 'Оформление...' : 'Подтвердить заказ'}
                    </button>
                </form>

                <aside className="checkout-summary custom-design-checkout-summary">
                    <h2 className="custom-design-checkout-summary__title">
                        Ваш AI-проект
                    </h2>

                    {imageUrl && (
                        <img
                            src={imageUrl}
                            alt="Изображение AI-проекта"
                            className="custom-design-checkout-summary__image"
                        />
                    )}

                    <p className="custom-design-checkout-summary__name">
                        Индивидуальный проект №{design.id}
                    </p>

                    <p className="checkout-summary__total">
                        Итого: {priceFormatter.format(design.finalPrice!)}
                    </p>

                    <Link
                        to="/orders"
                        className="custom-design-checkout-summary__back"
                    >
                        Вернуться к заказам
                    </Link>
                </aside>
            </div>
        </main>
    );
}