import {
    createCustomDesign,
    generateCustomDesignImage,
    getCustomDesignImage,
    getGuestCustomDesign,
    submitCustomDesign,
} from '../api/customDesignApi';

import {
    savePendingGuestDesign,
    getPendingGuestDesign,
    clearPendingGuestDesign,
} from '../utils/guestDesignStorage';

import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext';

import { useEffect, useState } from 'react';
import { getCategories } from '../../products/api/categoriesApi';
import type { Category } from '../../products/types/product';
import { getRussianErrorMessage } from '../../../shared/api/errorMessages';
import type {
    WoodType,
    DesignShape,
    EpoxyColor,
    DesignBackground,
    CreateCustomDesignRequest,
    CustomDesignResponse,
} from '../types/customDesign';

export function CustomDesignForm() {

    const navigate = useNavigate();
    const location = useLocation();
    const { isAuthenticated, isLoading: authLoading } = useAuth();
    const [categories, setCategories] = useState<Category[]>([]);
    const [categoryId, setCategoryId] = useState('');
    const [woodType, setWoodType] = useState<WoodType | ''>('');
    const [epoxyEnabled, setEpoxyEnabled] = useState(false);
    const [epoxyColor, setEpoxyColor] = useState<EpoxyColor>('TRANSPARENT');
    const [background, setBackground] =
        useState<DesignBackground>('NEUTRAL');
    const [comment, setComment] = useState('');
    const [shape, setShape] = useState<DesignShape | ''>('');
    const [lengthCm, setLengthCm] = useState('120');
    const [widthCm, setWidthCm] = useState('70');
    const [heightCm, setHeightCm] = useState('4');
    const [diameterCm, setDiameterCm] = useState('100');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [createdDesign, setCreatedDesign] =
        useState<CustomDesignResponse | null>(null);
    const [guestAccessToken, setGuestAccessToken] =
        useState<string | null>(null);
    const [designImage, setDesignImage] = useState<string | null>(null);
    const [generatingImage, setGeneratingImage] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function loadCategories() {
            setLoading(true);
            setError(null);

            try {
                const result = await getCategories();

                if (!cancelled) {
                    setCategories(result.filter(category => category.active));
                }
            } catch (err) {
                if (!cancelled) {
                    setError(getRussianErrorMessage(err));
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void loadCategories();

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if (authLoading) {
            return;
        }

        const pendingDesign = getPendingGuestDesign();

        if (!pendingDesign) {
            return;
        }

        let cancelled = false;

        const restoreDesign = async () => {
            try {
                const design = await getGuestCustomDesign(
                    pendingDesign.designId,
                    pendingDesign.guestAccessToken,
                );

                if (cancelled) {
                    return;
                }

                setCreatedDesign(design);
                setGuestAccessToken(pendingDesign.guestAccessToken);
                const imageBlob = await getCustomDesignImage(
                    design.id,
                    pendingDesign.guestAccessToken,
                );

                if (cancelled) {
                    return;
                }

                setDesignImage(URL.createObjectURL(imageBlob));
            } catch (err) {
                if (!cancelled) {
                    setSubmitError(getRussianErrorMessage(err));
                }
            }
        };

        void restoreDesign();

        return () => {
            cancelled = true;
        };
    }, [authLoading, isAuthenticated]);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setSubmitting(true);
        setSubmitError(null);
        setCreatedDesign(null);

        const request: CreateCustomDesignRequest = {
            categoryId: Number(categoryId),
            woodType: woodType as WoodType,
            shape: shape as DesignShape,
            epoxyEnabled,
            epoxyColor: epoxyEnabled ? epoxyColor : null,
            background,
            lengthCm: shape === 'ROUND' ? null : Number(lengthCm),
            widthCm: shape === 'ROUND'
                ? null
                : shape === 'SQUARE'
                    ? Number(lengthCm)
                    : Number(widthCm),
            heightCm: Number(heightCm),
            diameterCm: shape === 'ROUND' ? Number(diameterCm) : null,
            comment: comment.trim() || null,
        };

        try {
            const response = await createCustomDesign(request);

            setCreatedDesign(response.design);
            setGuestAccessToken(response.guestAccessToken);
        } catch (err) {
            setSubmitError(getRussianErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    }

    async function handleGenerateImage() {
        if (!createdDesign) {
            return;
        }

        setGeneratingImage(true);
        setSubmitError(null);

        try {
            const updatedDesign = await generateCustomDesignImage(
                createdDesign.id,
                guestAccessToken,
            );

            setCreatedDesign(updatedDesign);

            const imageBlob = await getCustomDesignImage(
                updatedDesign.id,
                guestAccessToken,
            );

            const imageUrl = URL.createObjectURL(imageBlob);
            setDesignImage(imageUrl);
        } catch (err) {
            setSubmitError(getRussianErrorMessage(err));
        } finally {
            setGeneratingImage(false);
        }
    }

    async function handleSubmitForReview() {
        if (!createdDesign) {
            return;
        }

        setSubmitting(true);
        setSubmitError(null);

        try {
            const response = await submitCustomDesign(
                createdDesign.id,
                guestAccessToken,
            );

            setCreatedDesign(response);
            clearPendingGuestDesign();
            setGuestAccessToken(null);
        } catch (err) {
            setSubmitError(getRussianErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    }
    return (
        <form
            className="custom-design-form"
            onSubmit={handleSubmit}
        >
            <section className="custom-design-form__section">
                <h2>Категория мебели</h2>

                {loading ? (
                    <p>Загрузка категорий...</p>
                ) : error ? (
                    <p role="alert">{error}</p>
                ) : (
                    <label>
                        Выберите категорию
                        <select
                            value={categoryId}
                            onChange={event => setCategoryId(event.target.value)}
                            required
                        >
                            <option value="">Выберите категорию</option>

                            {categories.map(category => (
                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
            </section>
            <section className="custom-design-form__section">
                <h2>Порода дерева</h2>

                <label>
                    Выберите древесину
                    <select
                        value={woodType}
                        onChange={event =>
                            setWoodType(event.target.value as WoodType | '')
                        }
                        required
                    >
                        <option value="">Выберите породу</option>
                        <option value="OAK">Дуб</option>
                        <option value="WALNUT">Орех</option>
                        <option value="ASH">Ясень</option>
                        <option value="BIRCH">Берёза</option>
                        <option value="KARAGACH">Карагач</option>
                    </select>
                </label>
            </section>
            <section className="custom-design-form__section">
                <h2>Форма изделия</h2>

                <label>
                    Выберите форму
                    <select
                        value={shape}
                        onChange={event =>
                            setShape(event.target.value as DesignShape | '')
                        }
                        required
                    >
                        <option value="">Выберите форму</option>
                        <option value="ROUND">Круглая</option>
                        <option value="RECTANGULAR">Прямоугольная</option>
                        <option value="OVAL">Овальная</option>
                        <option value="SQUARE">Квадратная</option>
                        <option value="IRREGULAR">Нестандартная</option>
                    </select>
                </label>
            </section>
            <section className="custom-design-form__section">
                <h2>Размеры изделия</h2>

                <div className="custom-design-form__dimensions">
                    {shape === 'ROUND' ? (
                        <label>
                            Диаметр (см)
                            <input
                                type="number"
                                min="20"
                                max="1000"
                                value={diameterCm}
                                onChange={event => setDiameterCm(event.target.value)}
                                required
                            />
                        </label>
                    ) : shape === 'SQUARE' ? (
                        <label>
                            Длина стороны (см)
                            <input
                                type="number"
                                min="20"
                                max="2000"
                                value={lengthCm}
                                onChange={event => {
                                    setLengthCm(event.target.value);
                                    setWidthCm(event.target.value);
                                }}
                                required
                            />
                        </label>
                    ) : (
                        <>
                            <label>
                                Длина (см)
                                <input
                                    type="number"
                                    min="20"
                                    max="2000"
                                    value={lengthCm}
                                    onChange={event => setLengthCm(event.target.value)}
                                    required
                                />
                            </label>

                            <label>
                                Ширина (см)
                                <input
                                    type="number"
                                    min="20"
                                    max="1000"
                                    value={widthCm}
                                    onChange={event => setWidthCm(event.target.value)}
                                    required
                                />
                            </label>
                        </>
                    )}

                    <label>
                        Толщина (см)
                        <input
                            type="number"
                            min="2"
                            max="1000"
                            value={heightCm}
                            onChange={event => setHeightCm(event.target.value)}
                            required
                        />
                    </label>
                </div>
            </section>
            <section className="custom-design-form__section">
                <h2>Эпоксидная смола</h2>

                <label className="custom-design-form__checkbox">
                    <input
                        type="checkbox"
                        checked={epoxyEnabled}
                        onChange={event => setEpoxyEnabled(event.target.checked)}
                    />
                    Использовать эпоксидную смолу
                </label>

                {epoxyEnabled && (
                    <label>
                        Цвет эпоксидной смолы
                        <select
                            value={epoxyColor}
                            onChange={event =>
                                setEpoxyColor(event.target.value as EpoxyColor)
                            }
                        >
                            <option value="TRANSPARENT">Прозрачный</option>
                            <option value="BLUE">Синий</option>
                            <option value="GREEN">Зелёный</option>
                            <option value="BLACK">Чёрный</option>
                            <option value="AMBER">Янтарный</option>
                            <option value="RED">Красный</option>
                        </select>
                    </label>
                )}
            </section>
            <section className="custom-design-form__section">
                <h2>Фон изображения</h2>

                <label>
                    Где показать вашу мебель?
                    <select
                        value={background}
                        onChange={event =>
                            setBackground(event.target.value as DesignBackground)
                        }
                        required
                    >
                        <option value="INTERIOR">Интерьер</option>
                        <option value="LIVING_ROOM">Гостиная</option>
                        <option value="KITCHEN">Кухня</option>
                        <option value="TERRACE">Терраса</option>
                        <option value="NATURE">Природа</option>
                        <option value="WORKSHOP">Мастерская</option>
                        <option value="NEUTRAL">Нейтральный фон</option>
                    </select>
                </label>
            </section>
            <section className="custom-design-form__section custom-design-form__section--wide">
                <h2>Дополнительные пожелания</h2>

                <label>
                    Опишите вашу идею (необязательно)
                    <textarea
                        value={comment}
                        onChange={event => setComment(event.target.value)}
                        maxLength={2000}
                        rows={5}
                        placeholder="Например: хочу стол с выразительным рисунком дерева и синей эпоксидной смолой..."
                    />
                </label>

                <p className="custom-design-form__counter">
                    {comment.length} / 2000
                </p>
            </section>
            <button
                type="submit"
                className="custom-design-form__submit"
                disabled={submitting || loading || categories.length === 0}
            >
                {submitting ? 'Создание дизайна...' : 'Создать дизайн'}
            </button>
            {submitError && (
                <p role="alert" className="custom-design-form__error custom-design-form__section--wide">
                    {submitError}
                </p>
            )}

            {createdDesign && (
                <div className="custom-design-form__result custom-design-form__section--wide">
                    <h2>Дизайн успешно создан!</h2>

                    <p>Номер дизайна: {createdDesign.id}</p>

                    <p>
                        Предварительная стоимость:{' '}
                        {createdDesign.estimatedPrice.toLocaleString('ru-RU')} ₽
                    </p>

                    <p>Статус: {createdDesign.status}</p>
                    {createdDesign.status === 'GENERATED' && (
                        <button
                            type="button"
                            onClick={() => {
                                if (!isAuthenticated) {
                                    savePendingGuestDesign(
                                        createdDesign.id,
                                        guestAccessToken ?? '',
                                    );

                                    navigate('/login', {
                                        state: {
                                            from: {
                                                pathname: '/custom-design',
                                            },
                                        },
                                    });

                                    return;
                                }

                                void handleSubmitForReview();
                            }}
                            disabled={submitting}
                        >
                            {submitting
                                ? 'Отправка...'
                                : 'Отправить на рассмотрение'}
                        </button>
                    )}

                    {!designImage && (
                        <button
                            type="button"
                            onClick={handleGenerateImage}
                            disabled={generatingImage}
                        >
                            {generatingImage
                                ? 'Генерация изображения...'
                                : 'Сгенерировать изображение'}
                        </button>
                    )}

                    {generatingImage && (
                        <div
                            className="custom-design-form__skeleton"
                            role="status"
                            aria-label="Генерация изображения"
                        >
                            <div className="custom-design-form__skeleton-image" />
                            <p>Создаём ваш дизайн...</p>
                            <span>Это может занять некоторое время</span>
                        </div>
                    )}

                    {designImage && (
                        <div className="custom-design-form__preview">
                            <h3>Ваш дизайн</h3>
                            <img
                                src={designImage}
                                alt="Сгенерированный дизайн мебели"
                            />
                        </div>
                    )}
                </div>
            )}
        </form>
    );
}