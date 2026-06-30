// lib/data.ts

export const heroImages = [
  {
    url: "https://th.bing.com/th/id/R.009960f07cecd31c2ba068f7ae14a04a?rik=SnhQgZgiYJbfow&pid=ImgRaw&r=0",
    alt: "Flood relief team helping victims"
  },
  {
    url: "https://tse3.mm.bing.net/th/id/OIP.J2FuqIRGZ6xFx9LN1u7ykQHaFj?w=1600&h=1200&rs=1&pid=ImgDetMain&o=7&rm=3",
    alt: "Emergency flood rescue operation"
  },
  {
    url: "https://i.dawn.com/primary/2022/09/12114826bf4ca1e.jpg",
    alt: "Food distribution to flood affected families"
  },
] as const;

export const testimonials = [
  {
    id: 1,
    name: "Ayesha Bibi",
    location: "Thatta, Sindh",
    story: "My family received food and shelter in just 18 hours.",
    img: "https://tse1.mm.bing.net/th/id/OIP._32M20QZ2_4OnsoFzIRfdAHaHa?rs=1&pid=ImgDetMain&o=7&rm=3"
  },
  {
    id: 2,
    name: "Al-Khidmat Foundation",
    location: "Partner NGO",
    story: "We served 12,000+ people with zero overlap thanks to smart assignment.",
    img: "https://tse2.mm.bing.net/th/id/OIP.obfiuTFcaUP93DEP5xOl-wHaHa?w=2560&h=2560&rs=1&pid=ImgDetMain&o=7&rm=3"
  },
  {
    id: 3,
    name: "Capt. Ahmed Raza",
    location: "NDMA Staff",
    story: "Real-time tracking saved days in coordination.",
    img: "https://tse3.mm.bing.net/th/id/OIP.hBcwJqtME_zw89gJ75PQMAHaHa?w=500&h=500&rs=1&pid=ImgDetMain&o=7&rm=3"
  },
  {
    id: 4,
    name: "Samar Abbas",
    location: "Swat Valley",
    story: "I tracked my aid from request to delivery — full transparency!",
    img: "https://static.vecteezy.com/system/resources/thumbnails/005/346/410/small/close-up-portrait-of-smiling-handsome-young-caucasian-man-face-looking-at-camera-on-isolated-light-gray-studio-background-photo.jpg"
  },
] as const;

export const faqs = [
  {
    id: 1,
    question: "How do I register as a victim?",
    answer: "Click 'Get Help Now' → fill your details → submit request."
  },
  {
    id: 2,
    question: "How are NGOs selected?",
    answer: "Our system automatically assigns the nearest NGO with matching resources."
  },
  {
    id: 3,
    question: "Is this platform official?",
    answer: "Yes. FDTMS is the official flood relief portal of NDMA Pakistan."
  },
  {
    id: 4,
    question: "Can I track my aid request?",
    answer: "Yes! Login to your victim portal to see live status updates."
  },
] as const;

export const partners = [
  { id: 1, name: "Al-Khidmat", url: "https://tse2.mm.bing.net/th/id/OIP.Ovo_gNQf65n8XxcENh5pYQHaHa?cb=ucfimg2&ucfimg=1&rs=1&pid=ImgDetMain&o=7&rm=3" },
  { id: 2, name: "Edhi Foundation", url: "https://static-01.daraz.pk/other/shop/04963c32d1bda5c546a6674b04817448.jpeg_200x200.jpg" },
  { id: 3, name: "Saylani Welfare", url: "https://tse2.mm.bing.net/th/id/OIP.Ovo_gNQf65n8XxcENh5pYQHaHa?cb=ucfimg2&ucfimg=1&rs=1&pid=ImgDetMain&o=7&rm=3" },
  { id: 4, name: "Akhuwat", url: "https://ngostoday.com/wp-content/uploads/2022/05/NGOs-Today-Logo-1024x1024.png" },
  { id: 5, name: "SRSP", url: "https://static-01.daraz.pk/other/shop/04963c32d1bda5c546a6674b04817448.jpeg_200x200.jpg" },
  { id: 6, name: "Helping Hand", url: "https://ngostoday.com/wp-content/uploads/2022/05/NGOs-Today-Logo-1024x1024.png" },
] as const;

export const galleryImages = [
  { id: 1, url: "https://th.bing.com/th/id/OIP.cmltDybs-4diVpAnBBD0KQHaEo?o=7rm=3&rs=1&pid=ImgDetMain&o=7&rm=3", alt: "Rescue boat operation" },
  { id: 2, url: "https://tse2.mm.bing.net/th/id/OIP.FR2bL3NghliMwaPA35Zg5QHaEc?rs=1&pid=ImgDetMain&o=7&rm=3", alt: "Medical aid camp" },
  { id: 3, url: "https://th.bing.com/th/id/R.009960f07cecd31c2ba068f7ae14a04a?rik=SnhQgZgiYJbfow&pid=ImgRaw&r=0", alt: "Food distribution" },
  { id: 4, url: "https://tse2.mm.bing.net/th/id/OIP.ZFcpBs1ekM8zSuOLsPZB1QHaEo?rs=1&pid=ImgDetMain&o=7&rm=3", alt: "Shelter camp setup" },
  { id: 5, url: "https://tse3.mm.bing.net/th/id/OIP.J2FuqIRGZ6xFx9LN1u7ykQHaFj?w=1600&h=1200&rs=1&pid=ImgDetMain&o=7&rm=3", alt: "Volunteers packing aid" },
  { id: 6, url: "https://i.dawn.com/primary/2022/09/12114826bf4ca1e.jpg", alt: "Emergency response team" },
] as const;