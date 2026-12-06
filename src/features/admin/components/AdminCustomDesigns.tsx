import {Fragment, useEffect, useRef, useState} from 'react';
import {CustomDesignAdminResponse} from "../../custom-design/types/customDesign";
import {
    getAdminCustomDesigns,
    getCustomDesignImage,
    reviewCustomDesign,
} from '../../custom-design/api/customDesignApi';
import type { CustomDesignStatus } from '../../custom-design/types/customDesign';
import type { ReviewCustomDesignRequest } from '../../custom-design/types/customDesign';
import '../admin-custom-design.css';

const statusLabels: Record<CustomDesignStatus, string> = {
    GENERATED: 'Сгенерирован',
    SUBMITTED: 'На рассмотрении',
    APPROVED: 'Одобрен',
    REJECTED: 'Отклонён',
    ADDED_TO_CATALOG: 'Добавлен в каталог',
};

export default function AdminCustomDesigns() {
    const expandedActionRef = useRef<HTMLDivElement | null>(null);

    const [designs, setDesigns] = useState<CustomDesignAdminResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedStatus, setSelectedStatus] = useState<CustomDesignStatus | 'ALL'>('ALL');
    const [expandedDesignId, setExpandedDesignId] = useState<number | null>(null);
    const [reviewData, setReviewData] = useState<Record<number, ReviewCustomDesignRequest>>({});
    const [updatingDesignId, setUpdatingDesignId] = useState<number | null>(null);
    const [designImages, setDesignImages] = useState<Record<number, string>>({});

    useEffect(() => {
        getAdminCustomDesigns()
            .then(setDesigns)
            .catch(() => setError('Не удалось загрузить AI-проекты'))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (expandedDesignId !== null) {
            expandedActionRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            });
        }
    }, [expandedDesignId]);

    const filteredDesigns = selectedStatus === 'ALL'
        ? designs
        : designs.filter((design) => design.status === selectedStatus);

    if (loading) {
        return <p>Загрузка AI-проектов...</p>;
    }

    if (error) {
        return <p className="admin-error">{error}</p>;
    }

    if (designs.length === 0) {
        return <p>Заявок на индивидуальный дизайн пока нет.</p>;
    }

    async function toggleDetails(designId: number) {
        if (expandedDesignId === designId) {
            setExpandedDesignId(null);
            return;
        }

        setExpandedDesignId(designId);

        if (!reviewData[designId]) {
            const design = designs.find((item) => item.id === designId);

            if (design) {
                setReviewData((current) => ({
                    ...current,
                    [designId]: {
                        status: 'APPROVED',
                        finalPrice: design.finalPrice,
                        adminComment: design.adminComment,
                    },
                }));
            }
        }

        if (!designImages[designId]) {
            try {
                const blob = await getCustomDesignImage(designId);
                const imageUrl = URL.createObjectURL(blob);

                setDesignImages((current) => ({
                    ...current,
                    [designId]: imageUrl,
                }));
            } catch (error) {
                console.error(`Не удалось загрузить изображение проекта №${designId}`, error);
            }
        }
    }

    function updateReviewData(
        designId: number,
        field: keyof ReviewCustomDesignRequest,
        value: string | number | null,
    ) {
        setReviewData((current) => ({
            ...current,
            [designId]: {
                status: current[designId]?.status ?? 'APPROVED',
                finalPrice: current[designId]?.finalPrice ?? null,
                adminComment: current[designId]?.adminComment ?? null,
                [field]: value,
            },
        }));
    }

    async function handleReview(designId: number) {
        const data = reviewData[designId] ?? {
            status: 'APPROVED',
            finalPrice: null,
            adminComment: null,
        };

        setUpdatingDesignId(designId);
        setError(null);

        try {
            await reviewCustomDesign(designId, data);

            const updatedDesigns = await getAdminCustomDesigns();
            setDesigns(updatedDesigns);
        } catch {
            setError('Не удалось сохранить решение по AI-проекту');
        } finally {
            setUpdatingDesignId(null);
        }
    }

    return (
        <section className="admin-custom-designs">
            <h2>Заявки на индивидуальный дизайн</h2>

            <div className="admin-custom-designs__toolbar">
                <label htmlFor="custom-design-status-filter">
                    Фильтр по статусу
                </label>

                <select
                    id="custom-design-status-filter"
                    value={selectedStatus}
                    onChange={(event) =>
                        setSelectedStatus(
                            event.target.value as CustomDesignStatus | 'ALL'
                        )
                    }
                >
                    <option value="ALL">Все проекты</option>

                    {Object.entries(statusLabels).map(([status, label]) => (
                        <option key={status} value={status}>
                            {label}
                        </option>
                    ))}
                </select>
            </div>

            <p>Всего заявок: {filteredDesigns.length}</p>

            {error && <p className="admin-error">{error}</p>}

            {loading ? (
                <p>Загрузка AI-проектов...</p>
            ) : designs.length === 0 ? (
                <p>Заявок на индивидуальный дизайн пока нет.</p>
            ) : filteredDesigns.length === 0 ? (
                <p>Нет проектов с выбранным статусом.</p>
            ) : (
                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Дата</th>
                            <th>Заказчик</th>
                            <th>Категория</th>
                            <th>Материал</th>
                            <th>Форма</th>
                            <th>Статус</th>
                            <th>Действия</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredDesigns.map((design) => (
                            <Fragment key={design.id}>
                                <tr>
                                    <td>{design.id}</td>
                                    <td>{new Date(design.createdAt).toLocaleDateString('ru-RU')}</td>
                                    <td>{design.userName || 'Гость'}</td>
                                    <td>{design.categoryName}</td>
                                    <td>{design.woodType}</td>
                                    <td>{design.shape}</td>
                                    <td>{statusLabels[design.status]}</td>
                                    <td>
                                        <div
                                            className="admin-custom-designs__actions"
                                            ref={expandedDesignId === design.id ? expandedActionRef : null}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => toggleDetails(design.id)}
                                            >
                                                {expandedDesignId === design.id ? 'Скрыть' : 'Подробнее'}
                                            </button>
                                        </div>
                                    </td>
                                </tr>

                                {expandedDesignId === design.id && (
                                    <tr>
                                        <td colSpan={8}>
                                            <div className="admin-custom-designs__details">
                                                {designImages[design.id] && (
                                                    <img
                                                        src={designImages[design.id]}
                                                        alt={`AI-проект №${design.id}`}
                                                        className="admin-custom-designs__image"
                                                    />
                                                )}
                                                <div className="admin-custom-designs__info">
                                                    <p><strong>Заказчик:</strong> {design.userName || 'Гость'}</p>
                                                    <p><strong>Email:</strong> {design.userEmail || '—'}</p>
                                                    <p><strong>Категория:</strong> {design.categoryName}</p>
                                                    <p><strong>Тип древесины:</strong> {design.woodType}</p>
                                                    <p><strong>Форма:</strong> {design.shape}</p>
                                                    <p><strong>Размеры:</strong> {design.lengthCm ?? '—'} × {design.widthCm ?? '—'} × {design.heightCm ?? '—'} см</p>
                                                    <p><strong>Диаметр:</strong> {design.diameterCm ? `${design.diameterCm} см` : '—'}</p>
                                                    <p><strong>Эпоксидная смола:</strong> {design.epoxyEnabled ? 'Да' : 'Нет'}</p>

                                                    {design.epoxyEnabled && (
                                                        <p><strong>Цвет смолы:</strong> {design.epoxyColor || '—'}</p>
                                                    )}

                                                    <p><strong>Фон:</strong> {design.background}</p>
                                                    <p><strong>Комментарий клиента:</strong> {design.comment || '—'}</p>
                                                    <p><strong>Ориентировочная стоимость:</strong> {design.estimatedPrice} ₽</p>
                                                </div>
                                                {reviewData[design.id] && (
                                                    <div className="admin-custom-designs__review">
                                                        <h3>Решение администратора</h3>

                                                        <label>
                                                            Окончательная стоимость (₽)
                                                            <input
                                                                type="number"
                                                                min="0.01"
                                                                step="0.01"
                                                                value={reviewData[design.id].finalPrice ?? ''}
                                                                onChange={(event) =>
                                                                    updateReviewData(
                                                                        design.id,
                                                                        'finalPrice',
                                                                        event.target.value === '' ? null : Number(event.target.value),
                                                                    )
                                                                }
                                                                placeholder="Введите окончательную стоимость"
                                                            />
                                                        </label>

                                                        <label>
                                                            Комментарий клиенту
                                                            <textarea
                                                                value={reviewData[design.id].adminComment ?? ''}
                                                                onChange={(event) =>
                                                                    updateReviewData(
                                                                        design.id,
                                                                        'adminComment',
                                                                        event.target.value || null,
                                                                    )
                                                                }
                                                                maxLength={2000}
                                                                rows={4}
                                                                placeholder="Комментарий по проекту..."
                                                            />
                                                        </label>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleReview(design.id)}
                                                            disabled={updatingDesignId === design.id}
                                                        >
                                                            {updatingDesignId === design.id
                                                                ? 'Сохранение...'
                                                                : 'Сохранить решение'}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </Fragment>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}