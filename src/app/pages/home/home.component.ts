import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CatalogService } from '../../core/api/catalog.service';
import { SeoService } from '../../core/seo/seo.service';
import { BlogCard, BlogService, blogCover } from '../../core/services/blog.service';
import { PROPERTY_TYPE_LABELS, Property, PropertyType } from '../../core/models/property.model';
import { InrCurrencyPipe } from '../../shared/pipes/inr-currency.pipe';
import { propertyCoverImage } from '../../shared/property-media';

interface CitySpot {
  name: string;
  tagline: string;
  image: string;
}

interface TypeSpot {
  type: PropertyType;
  label: string;
  image: string;
}


@Component({
  selector: 'app-home',
  imports: [RouterLink, FormsModule, InrCurrencyPipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly catalog = inject(CatalogService);
  private readonly blog = inject(BlogService);
  private readonly seo = inject(SeoService);

  readonly propertyTypes = Object.entries(PROPERTY_TYPE_LABELS) as [PropertyType, string][];

  city = 'Gurgaon';
  propertyType: PropertyType | '' = '';
  budget = '';

  featured: Property[] = [];
  featuredLoading = true;
  guides: BlogCard[] = [];

  readonly brands = [
    { name: 'DLF', logo: 'assets/brands/dlf.svg' },
    { name: 'Godrej', logo: 'assets/brands/godrej.svg' },
    { name: 'M3M', logo: 'assets/brands/m3m.svg' },
    { name: 'Sobha', logo: 'assets/brands/sobha.svg' },
    { name: 'Tata Housing', logo: 'assets/brands/tata.svg' },
    { name: 'Prestige', logo: 'assets/brands/prestige.svg' },
    { name: 'ATS', logo: 'assets/brands/ats.svg' },
    { name: 'Elan', logo: 'assets/brands/elan.svg' },
  ];

  readonly cities: CitySpot[] = [
    {
      name: 'Gurgaon',
      tagline: 'Golf Course Road · DLF · Sector 67',
      image:
        'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Noida',
      tagline: 'Sector 150 · Expressway corridors',
      image:
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Delhi',
      tagline: 'South Delhi · Dwarka · Rohini',
      image:
        'https://images.unsplash.com/photo-1582407947309-97d4cc461a70?auto=format&fit=crop&w=1200&q=80',
    },
    {
      name: 'Faridabad',
      tagline: 'Neharpar · Sector 75–89',
      image:
        'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80',
    },
  ];

  readonly types: TypeSpot[] = [
    {
      type: 'APARTMENT',
      label: 'Apartments',
      image:
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
    },
    {
      type: 'VILLA',
      label: 'Villas',
      image:
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80',
    },
    {
      type: 'INDEPENDENT_HOUSE',
      label: 'Independent houses',
      image:
        'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1000&q=80',
    },
    {
      type: 'PLOT',
      label: 'Plots',
      image:
        'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80',
    },
    {
      type: 'SOCIETY',
      label: 'Societies',
      image:
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
    },
  ];

  readonly steps = [
    {
      icon: 'home',
      title: 'Registered property',
      text: 'The seller registers the home with address, type and ownership details.',
    },
    {
      icon: 'document',
      title: 'Documents',
      text: 'Sale deed, encumbrance and tax records are checked against the listing.',
    },
    {
      icon: 'inspection',
      title: 'Inspection',
      text: 'An on-ground visit confirms layout, condition and what the papers claim.',
    },
    {
      icon: 'publish',
      title: 'Publish',
      text: 'The listing goes LIVE so buyers can browse it.',
    },
  ];

  cover(property: Property): string {
    return propertyCoverImage(property);
  }

  ngOnInit(): void {
    const origin = this.seo.origin();
    this.seo.set({
      title: 'Verified homes in Gurgaon, Noida, Delhi and Faridabad',
      description:
        'Titlefolio lists homes across NCR that already passed document review and a site inspection. Search apartments, villas and plots in Gurgaon, Noida, Delhi and Faridabad.',
      path: '/',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Titlefolio',
          url: `${origin}/`,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${origin}/browse?search={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'Titlefolio',
          url: `${origin}/`,
          logo: `${origin}/logo.svg`,
          areaServed: ['Gurgaon', 'Noida', 'Delhi', 'Faridabad'],
        },
      ],
    });
    this.catalog.list({ page: 1, limit: 4 }).subscribe({
      next: (res) => {
        this.featured = res.data ?? [];
        this.featuredLoading = false;
      },
      error: () => {
        this.featured = [];
        this.featuredLoading = false;
      },
    });
    this.blog.list({ limit: 3 }).subscribe({
      next: (res) => {
        this.guides = res.data ?? [];
      },
      error: () => {
        this.guides = [];
      },
    });
  }

  guideCover(post: BlogCard): string {
    return blogCover(post.coverImageUrl);
  }

  search(): void {
    let maxPrice: number | null = null;
    if (this.budget === '50') maxPrice = 5000000;
    if (this.budget === '100') maxPrice = 10000000;
    if (this.budget === '200') maxPrice = 20000000;
    if (this.budget === '500') maxPrice = 50000000;

    void this.router.navigate(['/browse'], {
      queryParams: {
        city: this.city || null,
        propertyType: this.propertyType || null,
        maxPrice,
        page: 1,
      },
    });
  }

  browseCity(city: string): void {
    void this.router.navigate(['/browse'], { queryParams: { city, page: 1 } });
  }

  browseType(type: PropertyType): void {
    void this.router.navigate(['/browse'], {
      queryParams: { propertyType: type, page: 1 },
    });
  }

  priceOf(property: Property): number {
    return Number(property.askingPrice);
  }
}
