export const FREE_SHIPPING_THRESHOLD = 100;
export const STANDARD_SHIPPING = 9.99;
export const TAX_RATE = 0.08;

export const PROMO_CODES = {
    STREAM10: { label: "10% off your order", percent: 10, minSubtotal: 0 },
    WELCOME20: { label: "20% off orders over $200", percent: 20, minSubtotal: 200 },
};

export const DELIVERY_OPTIONS = [
    { id: "standard", label: "Standard delivery", eta: "3–5 business days", price: STANDARD_SHIPPING },
    { id: "express", label: "Express delivery", eta: "1–2 business days", price: 19.99 },
];

// Returns null when the code is fine, otherwise a message for the shopper.
export function validatePromo(code, subtotal) {
    const promo = PROMO_CODES[code];
    if (!promo) return "This promo code isn't valid.";
    if (subtotal < promo.minSubtotal) {
        return `This code needs a subtotal of at least $${promo.minSubtotal}.`;
    }
    return null;
}

function round(value) {
    return Math.round(value * 100) / 100;
}

export function calculateTotals(items, promoCode = "", deliveryId = "standard") {
    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
    const itemCount = items.reduce((total, item) => total + item.quantity, 0);

    const promo = promoCode && !validatePromo(promoCode, subtotal) ? PROMO_CODES[promoCode] : null;
    const discount = promo ? subtotal * (promo.percent / 100) : 0;

    const delivery = DELIVERY_OPTIONS.find((option) => option.id === deliveryId) || DELIVERY_OPTIONS[0];
    const afterDiscount = subtotal - discount;

    let shipping = 0;
    if (items.length > 0) {
        if (delivery.id === "express") shipping = delivery.price;
        else shipping = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : delivery.price;
    }

    const tax = afterDiscount * TAX_RATE;

    return {
        itemCount,
        subtotal: round(subtotal),
        discount: round(discount),
        promo: promo ? promoCode : "",
        shipping: round(shipping),
        tax: round(tax),
        total: round(afterDiscount + shipping + tax),
        freeShippingLeft: Math.max(0, round(FREE_SHIPPING_THRESHOLD - afterDiscount)),
        delivery,
    };
}
