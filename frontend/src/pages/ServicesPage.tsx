import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Compass } from 'lucide-react';
import { usePageTitle } from '../hooks/usePageTitle';
import { fetchCategories } from '../services/dataService';
import type { Category } from '../types';

export function ServicesPage() {
  usePageTitle('Services', 'Modular kitchens, wardrobes, custom furniture, living halls, and turnkey interior design services.');
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  return (
    <div className="animate-fade-in">
      <section className="border-b border-[#E6DDD0] bg-[#F2EDE4]/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6F47]">
            Our Capabilities
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#2C2520] sm:text-5xl">
            Interior Design & Custom Solutions
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#6E655E]">
            Tailored residential and commercial interiors engineered for durability, ergonomics, and
            timeless visual calm.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.categoryId}
              className="flex flex-col rounded-2xl border border-[#E6DDD0] bg-white p-7 shadow-sm"
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#F2EDE4] text-[#8B6F47]">
                <Compass className="h-5 w-5" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[#2C2520]">
                {cat.categoryName}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-[#6E655E]">
                {cat.description}
              </p>
              <div className="mt-6 flex items-center gap-4 pt-4 border-t border-[#F2EDE4]">
                <Link
                  to={`/projects?category=${encodeURIComponent(cat.categoryId)}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B6F47] hover:text-[#5C472B]"
                >
                  View Projects <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to={`/book-appointment?service=${encodeURIComponent(cat.categoryName)}`}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[#F2EDE4] px-3 py-1.5 text-xs font-semibold text-[#2C2520] hover:bg-[#E6DDD0]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#8B6F47]" />
                  Book
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
