export const FALLBACK_SVG =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#111111"/>
          <stop offset="100%" stop-color="#EC0101"/>
        </linearGradient>
      </defs>
      <rect width="800" height="520" fill="url(#g)"/>
      <circle cx="650" cy="120" r="140" fill="#FFFFFF" fill-opacity="0.08"/>
      <circle cx="140" cy="430" r="180" fill="#FFFFFF" fill-opacity="0.06"/>
      <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="34" font-weight="700" letter-spacing="4">TRIVANA</text>
      <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" fill="#F3F4F6" font-family="Arial,sans-serif" font-size="16" letter-spacing="2">Travel · Stay · Celebrate</text>
    </svg>`
  );

export const HERO_SLIDES = [
  {
    name: "Manali",
    subtitle: "Snow peaks, mountain cabins & bonfire nights",
    url: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1800&q=85",
  },
  {
    name: "Goa",
    subtitle: "Sunset pool villas, beaches & electric nightlife",
    url: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1800&q=85",
  },
  {
    name: "Bali",
    subtitle: "Private jungle villas, ocean cliffs & tropical calm",
    url: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1800&q=85",
  },
  {
    name: "Dubai",
    subtitle: "Skyline luxury, desert safaris & yacht celebrations",
    url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=85",
  },
  {
    name: "Maldives",
    subtitle: "Overwater lagoons crafted for unforgettable escapes",
    url: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1800&q=85",
  },
  {
    name: "Switzerland",
    subtitle: "Alpine lakes, scenic rail & timeless mountain views",
    url: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1800&q=85",
  },
  {
    name: "Udaipur",
    subtitle: "Royal lake palaces & heritage rooftop celebrations",
    url: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1800&q=85",
  },
  {
    name: "Thailand",
    subtitle: "Island hopping, street food & vibrant coastal nights",
    url: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1800&q=85",
  },
];

export const PARTY_BG =
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=80";

export const STAY_CATEGORY_IMAGES: Record<string, string> = {
  "Private Villas": "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=80",
  "Luxury Resorts": "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80",
  Farmhouses: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80",
  Treehouses: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80",
  "Mountain Cabins": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80",
  "Pool Villas": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80",
  "Beach Houses": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
  "Camping Sites": "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80",
  Apartments: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80",
  Hostels: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80",
  "Heritage Properties": "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=80",
};
