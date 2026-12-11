
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Search,
  Plus,
  ShieldCheck,
  MapPin,
  Truck,
  Headphones,
  Dumbbell,
  ShoppingBag,
  ChevronRight,
  RefreshCw
} from "lucide-react";
import { useStore } from "../../context/StoreContext";

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2
  })}`;

const categoryDescriptions = {
  Protein: "Build your daily nutrition routine.",
  Performance: "Support your training goals.",
  "Pre-workout": "Prepare for your next session.",
  Wellness: "Everyday health and wellness essentials.",
  Accessories: "Useful essentials for your training."
};

export default function Home() {
  const {
    products,
    addToCart,
    productsLoading,
    productsError,
    fetchProducts
  } = useStore();

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const availableProducts = useMemo(
    () => products.filter((product) => product.isActive !== false),
    [products]
  );

  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        availableProducts
          .map((product) => product.category)
          .filter(Boolean)
      )
    ];
  }, [availableProducts]);

  const filteredProducts = useMemo(() => {
    return availableProducts.filter((product) => {
      const matchesCategory =
        category === "All" || product.category === category;

      const searchableText = [
        product.name,
        product.brand,
        product.category,
        product.description
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(
        search.trim().toLowerCase()
      );

      return matchesCategory && matchesSearch;
    });
  }, [availableProducts, category, search]);

  const featuredProducts = availableProducts.slice(0, 4);

  const categoryCards = useMemo(() => {
    return categories
      .filter((item) => item !== "All")
      .map((item) => {
        const product = availableProducts.find(
          (p) => p.category === item && p.image
        );

        const count = availableProducts.filter(
          (p) => p.category === item
        ).length;

        return {
          name: item,
          image: product?.image || "",
          count
        };
      });
  }, [categories, availableProducts]);

  const heroProduct = availableProducts.find(
    (product) => product.image
  );

  const scrollToProducts = () => {
    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  return (
    <main className="premium-home">

      {/* HERO */}
      <section className="premium-hero">
        <div className="premium-hero-glow" />

        <div className="premium-hero-inner">
          <div className="premium-hero-content">
            <div className="premium-eyebrow">
              <span className="premium-eyebrow-line" />
              YOUR LOCAL FITNESS STORE
            </div>

            <h1>
              BUILT FOR
              <br />
              <span>YOUR NEXT</span>
              <br />
              <span className="premium-lime">LEVEL.</span>
            </h1>

            <p>
              Your neighbourhood destination for sports nutrition
              and fitness essentials. Discover products, check
              availability and order directly from your local store.
            </p>

            <div className="premium-hero-actions">
              <button
                type="button"
                className="premium-button"
                onClick={scrollToProducts}
              >
                SHOP COLLECTION
                <ArrowRight size={18} />
              </button>

              <Link
                to="/cart"
                className="premium-outline-button"
              >
                <ShoppingBag size={17} />
                VIEW CART
              </Link>
            </div>

            <div className="premium-hero-trust">
              <span><ShieldCheck size={15} /> Local store</span>
              <span><Truck size={15} /> Pickup & delivery</span>
            </div>
          </div>

          <div className="premium-hero-visual">
            <div className="premium-hero-orbit premium-orbit-one" />
            <div className="premium-hero-orbit premium-orbit-two" />

            {heroProduct ? (
              <div className="premium-hero-product">
                {heroProduct.image && (
                  <img
                    src={heroProduct.image}
                    alt={heroProduct.name}
                  />
                )}

                <div className="premium-hero-product-label">
                  <small>AVAILABLE AT OUR STORE</small>
                  <strong>{heroProduct.name}</strong>
                  <span>{money(heroProduct.price)}</span>
                </div>
              </div>
            ) : (
              <div className="premium-hero-placeholder">
                <Dumbbell size={100} strokeWidth={1} />
                <span>TRAIN SMARTER.</span>
              </div>
            )}

            <div className="premium-floating-tag">
              <span>01</span>
              <div>
                <small>YOUR GOALS</small>
                <strong>YOUR PACE.</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="premium-hero-bottom">
          <span>SUPPLEDESK / SPORTS NUTRITION</span>
          <span>SHOP LOCAL. TRAIN BETTER.</span>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="premium-trust-strip">
        <div>
          <ShieldCheck size={22} />
          <span>
            <strong>Trusted shopping</strong>
            <small>Local store experience</small>
          </span>
        </div>

        <div>
          <Truck size={22} />
          <span>
            <strong>Flexible fulfilment</strong>
            <small>Pickup or local delivery</small>
          </span>
        </div>

        <div>
          <ShoppingBag size={22} />
          <span>
            <strong>Easy ordering</strong>
            <small>Order directly online</small>
          </span>
        </div>

        <div>
          <Headphones size={22} />
          <span>
            <strong>Personal support</strong>
            <small>Contact your local store</small>
          </span>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="premium-section premium-categories">
        <div className="premium-section-heading">
          <div>
            <span className="premium-section-kicker">
              EXPLORE THE COLLECTION
            </span>
            <h2>SHOP BY <span>CATEGORY.</span></h2>
            <p>Find the essentials for your training routine.</p>
          </div>

          <button
            type="button"
            className="premium-text-link"
            onClick={scrollToProducts}
          >
            ALL PRODUCTS <ArrowRight size={16} />
          </button>
        </div>

        {productsLoading ? (
          <div className="premium-loading">
            Loading categories...
          </div>
        ) : categoryCards.length > 0 ? (
          <div className="premium-category-grid">
            {categoryCards.map((item, index) => (
              <button
                type="button"
                className="premium-category-card"
                key={item.name}
                onClick={() => {
                  setCategory(item.name);
                  scrollToProducts();
                }}
              >
                <div className="premium-category-image">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                    />
                  ) : (
                    <Dumbbell size={45} strokeWidth={1} />
                  )}

                  <span className="premium-category-number">
                    0{index + 1}
                  </span>

                  <span className="premium-category-arrow">
                    <ArrowRight size={19} />
                  </span>
                </div>

                <div className="premium-category-info">
                  <div>
                    <h3>{item.name}</h3>
                    <p>
                      {categoryDescriptions[item.name] ||
                        `Explore ${item.name.toLowerCase()} products.`}
                    </p>
                  </div>

                  <small>{item.count} PRODUCTS</small>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="premium-empty">
            Add products from the owner dashboard to display categories.
          </div>
        )}
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="premium-featured">
        <div className="premium-section">
          <div className="premium-section-heading">
            <div>
              <span className="premium-section-kicker">
                AVAILABLE AT OUR STORE
              </span>
              <h2>FEATURED <span>ESSENTIALS.</span></h2>
              <p>Explore products currently available in our collection.</p>
            </div>

            <button
              type="button"
              className="premium-text-link"
              onClick={scrollToProducts}
            >
              SHOP ALL <ArrowRight size={16} />
            </button>
          </div>

          {productsLoading ? (
            <div className="premium-loading">
              Loading products...
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="premium-product-grid">
              {featuredProducts.map((product) => (
                <article
                  className="premium-product-card"
                  key={product.id}
                >
                  <div className="premium-product-image">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                      />
                    ) : (
                      <Dumbbell size={55} strokeWidth={1} />
                    )}

                    <span>{product.category}</span>
                  </div>

                  <div className="premium-product-info">
                    <small>{product.brand}</small>
                    <h3>{product.name}</h3>
                    <p>{product.size || "Available now"}</p>

                    <div className="premium-product-bottom">
                      <strong>{money(product.price)}</strong>

                      <button
                        type="button"
                        disabled={Number(product.stock) <= 0}
                        onClick={() => addToCart(product)}
                        aria-label={`Add ${product.name} to cart`}
                      >
                        <Plus size={17} />
                        {Number(product.stock) <= 0
                          ? "SOLD OUT"
                          : "ADD"}
                      </button>
                    </div>

                    {Number(product.stock) > 0 &&
                      Number(product.stock) <= 5 && (
                        <div className="premium-stock-note">
                          Only {product.stock} left
                        </div>
                      )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="premium-empty">
              No products available yet.
            </div>
          )}
        </div>
      </section>

      {/* WHY SUPPLEDESK */}
      <section className="premium-section premium-why">
        <div className="premium-why-heading">
          <span className="premium-section-kicker">
            THE SUPPLEDESK DIFFERENCE
          </span>

          <h2>
            MORE THAN
            <br />
            <span>A STORE.</span>
          </h2>

          <p>
            A convenient local destination for your sports nutrition
            and fitness essentials.
          </p>
        </div>

        <div className="premium-why-grid">
          <article>
            <span className="premium-why-icon">
              <ShieldCheck size={25} />
            </span>
            <small>01 / SHOP WITH CONFIDENCE</small>
            <h3>Trusted products.</h3>
            <p>
              Browse the products available at your neighbourhood store.
            </p>
          </article>

          <article>
            <span className="premium-why-icon">
              <MapPin size={25} />
            </span>
            <small>02 / SHOP LOCAL</small>
            <h3>Closer to you.</h3>
            <p>
              Check availability and connect directly with the store.
            </p>
          </article>

          <article>
            <span className="premium-why-icon">
              <Truck size={25} />
            </span>
            <small>03 / EASY FULFILMENT</small>
            <h3>Your way.</h3>
            <p>
              Choose store pickup or local delivery when ordering.
            </p>
          </article>

          <article>
            <span className="premium-why-icon">
              <Headphones size={25} />
            </span>
            <small>04 / PERSONAL SERVICE</small>
            <h3>Real support.</h3>
            <p>
              Reach out to the shop for questions about products and orders.
            </p>
          </article>
        </div>
      </section>

      {/* PROMOTIONAL BANNER */}
      <section className="premium-promo">
        <div className="premium-promo-content">
          <span className="premium-section-kicker">
            YOUR NEXT SESSION STARTS HERE
          </span>

          <h2>
            SHOW UP.
            <br />
            <span>PUT IN THE WORK.</span>
          </h2>

          <p>
            Explore our available sports nutrition and fitness essentials.
          </p>

          <button
            type="button"
            className="premium-button"
            onClick={scrollToProducts}
          >
            EXPLORE PRODUCTS
            <ArrowRight size={18} />
          </button>
        </div>

        <div className="premium-promo-mark">
          <Dumbbell size={115} strokeWidth={0.8} />
          <span>SUPPLEDESK</span>
        </div>
      </section>

      {/* FULL CATALOGUE */}
      <section className="premium-section premium-catalogue" id="products">
        <div className="premium-section-heading">
          <div>
            <span className="premium-section-kicker">
              THE FULL COLLECTION
            </span>
            <h2>FIND YOUR <span>ESSENTIALS.</span></h2>
            <p>Search and explore our current store inventory.</p>
          </div>

          <Link to="/cart" className="premium-text-link">
            VIEW CART <ArrowRight size={16} />
          </Link>
        </div>

        <div className="premium-catalogue-toolbar">
          <div className="premium-filter-list">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={
                  category === item
                    ? "premium-filter active"
                    : "premium-filter"
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <label className="premium-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..."
            />
          </label>
        </div>

        {productsError && (
          <div className="premium-error">
            <span>{productsError}</span>
            <button type="button" onClick={fetchProducts}>
              <RefreshCw size={15} /> Retry
            </button>
          </div>
        )}

        {productsLoading ? (
          <div className="premium-loading">
            Loading your store collection...
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="premium-product-grid">
            {filteredProducts.map((product) => (
              <article
                className="premium-product-card"
                key={product.id}
              >
                <div className="premium-product-image">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                    />
                  ) : (
                    <Dumbbell size={55} strokeWidth={1} />
                  )}

                  <span>{product.category}</span>

                  {Number(product.stock) <= 0 && (
                    <span className="premium-out-stock">
                      OUT OF STOCK
                    </span>
                  )}
                </div>

                <div className="premium-product-info">
                  <small>{product.brand}</small>
                  <h3>{product.name}</h3>
                  <p>{product.size || "Available now"}</p>

                  <div className="premium-product-bottom">
                    <strong>{money(product.price)}</strong>

                    <button
                      type="button"
                      disabled={Number(product.stock) <= 0}
                      onClick={() => addToCart(product)}
                    >
                      <Plus size={17} />
                      {Number(product.stock) <= 0
                        ? "SOLD OUT"
                        : "ADD"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="premium-empty">
            No products match your search. Try another category or search term.
          </div>
        )}
      </section>

      {/* STORE CTA */}
      <section className="premium-store-cta" id="about">
        <div>
          <span className="premium-section-kicker">
            YOUR NEIGHBOURHOOD FITNESS PARTNER
          </span>

          <h2>
            YOUR GOALS.
            <br />
            <span>OUR LOCAL STORE.</span>
          </h2>

          <p>
            Need help with product availability or an order?
            Get in touch with our store.
          </p>
        </div>

        <a href="#contact" className="premium-button">
          CONTACT THE STORE
          <ArrowRight size={18} />
        </a>
      </section>

    </main>
  );
}
