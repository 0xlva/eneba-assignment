import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { marketplaceService } from "../api/services";
import type { Product } from "../types/marketplace";
import { ProductCard } from "../components/product/ProductCard";
import { useFavourites } from "../hooks/useFavourites";

export default function FavouritesPage() {
  const { ids, toggle } = useFavourites();
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    marketplaceService
      .getProducts()
      .then(setCatalog)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return <div className="py-20 text-center text-white/70">Kraunama...</div>;
  if (error)
    return (
      <div role="alert" className="py-20 text-center text-white/70">
        Nepavyko įkelti mėgstamiausių. Bandykite vėliau.
      </div>
    );

  // Newest first; ids of products that no longer exist are skipped
  const products = [...ids]
    .reverse()
    .map((id) => catalog.find((p) => String(p.id) === id))
    .filter((p): p is Product => !!p);

  if (products.length === 0)
    return (
      <div className="p-12 text-center space-y-4">
        <h1 className="text-2xl font-black">Mėgstamiausių dar nėra</h1>
        <p className="text-white/60 text-sm pb-[15px]">
          Paspauskite širdelę prie prekės, kad ją išsaugotumėte.
        </p>
        <Link
          to="/store"
          className="inline-block bg-eneba-accent text-eneba-bg font-extrabold px-6 py-2.5 rounded-md"
        >
          Į parduotuvę
        </Link>
      </div>
    );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black">Mėgstamiausi ({products.length})</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
