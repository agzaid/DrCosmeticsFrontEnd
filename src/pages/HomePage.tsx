import React, { useEffect, useState } from 'react';
import type { Product, PromotionalBanner, ProductCategory, CategoryItem } from '../types';
import { catalogApi } from '../api/api';
import { mediaUrl } from '../api/config';
import { useLanguage } from '../context/LanguageContext';
import { ProductCard } from '../components/products/ProductCard';
import { ErrorState } from '../components/common/ErrorState';
import { PromoPopup } from '../components/common/PromoPopup';

interface HomePageProps {
  banners: PromotionalBanner[];
  categories: CategoryItem[];
  onNavigateToShop: (filter?: { category?: ProductCategory; sort?: string }) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  banners,
  categories,
  onNavigateToShop,
  onSelectProduct,
  onQuickAdd,
}) => {
  const { t, l, language } = useLanguage();

  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoadError(false);

    Promise.all([
      catalogApi.products({ sort: 'featured', pageSize: 4 }, controller.signal),
      catalogApi.products({ sort: 'bestSellers', pageSize: 4 }, controller.signal),
      catalogApi.products({ sort: 'newest', pageSize: 4 }, controller.signal),
    ])
      .then(([featured, bestSelling, newest]) => {
        if (controller.signal.aborted) {
          return;
        }
        setFeaturedProducts(featured.products);
        setBestSellers(bestSelling.products);
        setNewArrivals(newest.products);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.warn('Failed to load home collections:', error);
          setFeaturedProducts([]);
          setBestSellers([]);
          setNewArrivals([]);
          setLoadError(true);
        }
      });

    return () => controller.abort();
  }, [reloadNonce]);

  // The promotion comes only from the banners the API returned; with none active there is no popup.
  const heroBanner = banners[0];

  return (
    <div className="space-y-12 sm:space-y-16 pb-12">
      
      <h1 className="sr-only">{t('brand.name')}</h1>
      {/* 1. First-visit promotion (once per session; closable) */}
      {heroBanner && (
        <PromoPopup banner={heroBanner} onShop={(category) => onNavigateToShop({ category })} />
      )}

      {/* 2. Category Shortcuts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs font-bold text-[#8B6E7E] uppercase tracking-wider">{t('home.curated')}</p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D1E2F]">
              {t('home.shopByCategory')}
            </h2>
          </div>
          <button
            onClick={() => onNavigateToShop()}
            className="text-xs sm:text-sm font-bold text-[#8B263E] hover:underline flex items-center gap-1"
          >
            <span>{t('cat.all')}</span>
            {language === 'ar' ? '←' : '→'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onNavigateToShop({ category: cat.slug })}
              className="group relative rounded-2xl overflow-hidden aspect-4/5 text-left rtl:text-right border border-[#E8D6D1] shadow-xs hover:shadow-md transition-all duration-300"
            >
              <img
                src={mediaUrl(cat.imageUrl)}
                alt={l(cat.name)}
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2D1E2F]/90 via-[#2D1E2F]/30 to-transparent flex flex-col justify-end p-3.5 sm:p-4 text-white">
                <span className="font-serif text-base sm:text-lg font-bold leading-snug">
                  {l(cat.name)}
                </span>
                <span className="text-[10px] text-[#F3D8D3] opacity-80 group-hover:opacity-100 transition">
                  {l(cat.description)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {loadError ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorState onRetry={() => setReloadNonce((current) => current + 1)} />
        </section>
      ) : (
        <>
          {/* 3. Featured Picks Section */}
          <section data-testid="home-featured" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-bold text-[#8B6E7E] uppercase tracking-wider">{t('home.editorsChoice')}</p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D1E2F]">
                  {t('home.featuredTitle')}
                </h2>
              </div>
              <button
                onClick={() => onNavigateToShop({ sort: 'featured' })}
                className="text-xs sm:text-sm font-bold text-[#8B263E] hover:underline"
              >
                {t('home.viewAll')} {language === 'ar' ? '←' : '→'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {featuredProducts.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  onSelect={onSelectProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          </section>

          {/* 4. Best Sellers Section */}
          <section data-testid="home-bestsellers" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-bold text-[#8B6E7E] uppercase tracking-wider">{t('home.communityFavorites')}</p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D1E2F]">
                  {t('home.bestSellersTitle')}
                </h2>
              </div>
              <button
                onClick={() => onNavigateToShop({ sort: 'bestSellers' })}
                className="text-xs sm:text-sm font-bold text-[#8B263E] hover:underline"
              >
                {t('home.exploreBestSellers')} {language === 'ar' ? '←' : '→'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {bestSellers.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  onSelect={onSelectProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          </section>

          {/* 5. New Arrivals */}
          <section data-testid="home-newarrivals" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-bold text-[#8B6E7E] uppercase tracking-wider">{t('home.freshIn')}</p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D1E2F]">
                  {t('home.newArrivalsTitle')}
                </h2>
              </div>
              <button
                onClick={() => onNavigateToShop({ sort: 'newest' })}
                className="text-xs sm:text-sm font-bold text-[#8B263E] hover:underline"
              >
                {t('home.browseNewest')} {language === 'ar' ? '←' : '→'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {newArrivals.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  onSelect={onSelectProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          </section>
        </>
      )}

    </div>
  );
};
