import laptop from "../assets/Image/laptop.png";
import speaker from "../assets/Image/speaker.png";
import tv from "../assets/Image/tv.png";
import watch from "../assets/Image/watch.png";

// Home page showcase — each card opens the matching DummyJSON category.
const categories = [
    {
        id: 1,
        name: "Laptops",
        description: "Power for work, study and play",
        slug: "laptops",
        image: laptop,
    },
    {
        id: 2,
        name: "Audio & Accessories",
        description: "Speakers, earbuds and more",
        slug: "mobile-accessories",
        image: speaker,
    },
    {
        id: 3,
        name: "Tablets & Screens",
        description: "Big displays, light devices",
        slug: "tablets",
        image: tv,
    },
    {
        id: 4,
        name: "Watches",
        description: "Smart and classic timepieces",
        slug: "mens-watches",
        image: watch,
    },
];

export default categories;
