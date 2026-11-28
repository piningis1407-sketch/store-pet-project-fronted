import { CustomDesignForm } from '../components/CustomDesignForm';
import '../custom-design.css';

export function CustomDesignPage() {
    return (
        <main className="custom-design-page">
            <header className="custom-design-page__header">
                <h1>Создайте свою мебель</h1>
                <p>
                    Выберите материалы, форму и размеры.
                    Мы поможем воплотить вашу идею в жизнь.
                </p>
            </header>

            <div className="custom-design-page__content">
                <CustomDesignForm />
            </div>
        </main>
    );
}