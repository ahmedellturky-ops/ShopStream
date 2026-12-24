import CategoryCard from "./CategoryCard";
import SectionHeading from "./SectionHeading";
import categories from "../data/categories";

export default function TopCategories() {
    const layout = ["category-large", "category-small", "category-small", "category-wide"];

    return (
        <section className="home-section">
            <SectionHeading
                eyebrow="Shop by category"
                title="Top Categories"
                text="Curated gear for every lifestyle."
                linkTo="/categories"
                linkLabel="See all categories"
            />

            <div className="categories-layout">
                {categories.map((category, index) => (
                    <div className={layout[index]} key={category.id}>
                        <CategoryCard {...category} />
                    </div>
                ))}
            </div>
        </section>
    );
}
