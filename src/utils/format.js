const currency = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});

export function formatPrice(value) {
    return currency.format(Number(value) || 0);
}

export function formatCategory(category = "") {
    return category
        .replace(/-/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function formatDate(value) {
    return new Date(value).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

// Price before the discount, from DummyJSON's discountPercentage.
export function originalPrice(product) {
    const discount = Number(product?.discountPercentage) || 0;
    if (discount <= 0 || discount >= 100) return null;
    return product.price / (1 - discount / 100);
}
