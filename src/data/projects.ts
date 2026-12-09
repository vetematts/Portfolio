export type Project = {
  id: string;
  number: string;
  name: string;
  category: string;
  image?: string;
  imageAlt?: string;
  previewVideo?: string;
  shareImage?: string;
  shareImageAlt?: string;
  url?: string;
  source?: string;
  description: string;
  contribution?: string;
  technologies?: string[];
  note?: string;
};

export const projects: Project[] = [
  {
    id: "matte-web",
    number: "01",
    name: "Matte Web",
    category: "Studio website",
    image: "/projects/matte-web.jpg",
    imageAlt:
      "Matte Web homepage with the headline “Websites, designed with care.” on charcoal",
    previewVideo: "/projects/matte-web.mp4",
    shareImage: "/projects/matte-web-share.png",
    shareImageAlt:
      "Matte Web’s blue MW monogram and wordmark on charcoal, with Web design & development",
    url: "https://matteweb.com",
    description:
      "The website for Matte Web, my web design and development studio for small businesses and community organisations.",
    contribution:
      "I designed and built it as a static site, with recorded project tours, self-hosted type and scroll-led motion that respects reduced-motion settings.",
    technologies: ["HTML", "CSS", "JavaScript"],
  },
  {
    id: "cinecritic",
    number: "02",
    name: "CineCritic",
    category: "Film discovery",
    image: "/projects/cinecritic.jpg",
    imageAlt:
      "CineCritic homepage with a dark interface and rows of movie posters",
    previewVideo: "/projects/cinecritic.mp4",
    shareImage: "https://cinecritic-fawn.vercel.app/CineCritic.JPG",
    shareImageAlt: "CineCritic link preview",
    url: "https://cinecritic.matteoc.dev",
    source: "https://github.com/vetematts/CineCritic",
    description: "A web app for browsing films and writing reviews.",
    contribution:
      "My work spans the interface and API, including responsive movie pages and film discovery.",
    technologies: ["React", "Node.js", "Express", "PostgreSQL"],
    note: "The demo may take a moment to load.",
  },
  {
    id: "redlands-bonsai",
    number: "03",
    name: "Redlands Bonsai",
    category: "Club website",
    image: "/projects/bonsai.jpg",
    imageAlt:
      "Redlands Bonsai Society website with a warm cream layout, bonsai photography and event information",
    previewVideo: "/projects/bonsai.mp4",
    shareImage:
      "https://redlands-bonsai-society.vercel.app/opengraph-image.png",
    shareImageAlt: "Redlands Bonsai Society link preview",
    url: "https://redlandsbonsai.matteoc.dev",
    description:
      "A website for Redlands Bonsai Society, with events, newsletters and membership information.",
    contribution:
      "I rebuilt the site with clearer navigation and a responsive layout, keeping the club’s identity and photography.",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS"],
  },
  {
    id: "juicy-golden",
    number: "04",
    name: "Juicy Golden",
    category: "Salon redesign",
    image: "/projects/juicy-golden.jpg",
    imageAlt:
      "Juicy Golden redesigned homepage with salon photography, gold branding and a clear booking link",
    previewVideo: "/projects/juicy-golden.mp4",
    shareImage:
      "https://vetematts.github.io/JuicyGolden/assets/share-preview.jpg",
    shareImageAlt:
      "Juicy Golden gold wordmark and brand symbols over the salon frontage",
    url: "https://vetematts.github.io/JuicyGolden/",
    description:
      "An independent salon website redesign, with services, pricing and a direct booking link.",
    contribution:
      "I reworked the layout and mobile booking access around the salon’s existing lettering, photography and film.",
    technologies: ["HTML", "CSS", "JavaScript"],
  },
  {
    id: "plex-toolkit",
    number: "05",
    name: "Plex Toolkit",
    category: "Library tools",
    source: "https://github.com/vetematts/PlexToolkit",
    description: "Tools for managing Plex collections, metadata and artwork.",
    contribution:
      "I built a command-line workflow for creating film collections and updating artwork, while preserving manually locked images.",
    technologies: ["Python", "Plex API", "TMDb API"],
  },
  {
    id: "earlier-portfolio",
    number: "06",
    name: "First portfolio",
    category: "Earlier work",
    image: "/projects/earlier-portfolio.jpg",
    imageAlt:
      "Matt’s first portfolio with a cream background, MC logo and illustrated portrait",
    url: "https://vetematts.github.io/portfolio-og/",
    source: "https://github.com/vetematts/portfolio-og",
    description: "My original portfolio, showing an earlier approach to the site.",
    contribution:
      "I built the responsive layouts and light/dark theme controls.",
    technologies: ["HTML", "CSS", "JavaScript"],
  },
];
