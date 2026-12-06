import {useEffect, useState} from 'react';
import type { Product } from '../types/product';
import { Link,  useLocation  } from 'react-router-dom';
import {useCart} from "../../cart/context/CartContext";
import {getProductImage} from "../api/productApi";

interface ProductCardProps {
    product: Product;
}

const priceFormatter = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 2,
});

export function ProductCard({ product }: ProductCardProps) {
    const [imageError, setImageError] = useState(false);
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const location = useLocation();
    const { addItem } = useCart();
    const [added, setAdded] = useState(false);

    useEffect(() => {
        let objectUrl: string | null = null;
        let active = true;

        setImageError(false);
        setImageSrc(null);

        if (!product.imageUrl) {
            return;
        }

        // Для обычных товаров оставляем прежнюю загрузку изображения
        if (!product.imageUrl.startsWith('/api/custom-designs/')) {
            setImageSrc(product.imageUrl);
            return;
        }

        getProductImage(product.imageUrl)
            .then(blob => {
                if (!active) return;

                objectUrl = URL.createObjectURL(blob);
                setImageSrc(objectUrl);
            })
            .catch(() => {
                if (active) {
                    setImageError(true);
                }
            });

        return () => {
            active = false;

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [product.imageUrl]);

    function handleAddToCart() {
        addItem(product);
        setAdded(true);
    }

    const hasImage = Boolean(imageSrc) && !imageError;
    const inStock = product.stockQuantity > 0;
    const currentCatalogUrl = location.pathname + location.search;
    return (
        <article className="product-card">
            <Link
                className="product-card__link"
                to={`/products/${product.id}`}
                state={{ from: currentCatalogUrl }}
                aria-label={`Подробнее о товаре: ${product.name}`}
            >
                <div className="product-card__media">
                    {hasImage ? (
                        <img
                            className="product-card__image"
                            src={imageSrc!}
                            alt={product.name}
                            loading="lazy"
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <div
                            className="product-card__placeholder"
                            role="img"
                            aria-label={`Изображение товара «${product.name}» недоступно`}
                        >
                            <span>Изображение недоступно</span>
                        </div>
                    )}

                    {!inStock && (
                        <span className="product-card__badge">
                        Нет в наличии
                    </span>
                    )}
                </div>

                <div className="product-card__content">
                    {product.category && (
                        <p className="product-card__category">
                            {product.category.name}
                        </p>
                    )}

                    <h2 className="product-card__title">
                        {product.name}
                    </h2>

                    <p className="product-card__description">
                        {product.description || 'Описание отсутствует'}
                    </p>

                    <div className="product-card__footer">
                        <p className="product-card__price">
                            {priceFormatter.format(product.price)}
                        </p>

                        <p
                            className={
                                inStock
                                    ? 'product-card__stock product-card__stock--available'
                                    : 'product-card__stock product-card__stock--unavailable'
                            }
                        >
                            {inStock
                                ? `В наличии: ${product.stockQuantity} шт.`
                                : 'Под заказ'}
                        </p>
                    </div>
                </div>
            </Link>
            <button
                type="button"
                className="product-card__add-to-cart"
                onClick={handleAddToCart}
                disabled={!inStock}
            >
                {!inStock ? 'Нет в наличии' : added ? 'Добавлено' : 'В корзину'}
            </button>
        </article>
    );
}