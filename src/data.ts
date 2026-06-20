import { Product, Category, ShippingPrice } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-electronics', name: 'Electronics', image: 'devices' },
  { id: 'cat-fashion', name: 'Fashion', image: 'apparel' },
  { id: 'cat-beauty', name: 'Beauty', image: 'face_retouching_natural' },
  { id: 'cat-home', name: 'Home & Living', image: 'kitchen' },
  { id: 'cat-sports', name: 'Sports', image: 'sports_soccer' },
  { id: 'cat-accessories', name: 'Accessories', image: 'watch' }
];

export const INITIAL_SHIPPING_PRICES: ShippingPrice[] = [
  { id: 'ship-algiers', wilaya: 'Algiers', price: 500 },
  { id: 'ship-oran', wilaya: 'Oran', price: 700 },
  { id: 'ship-blida', wilaya: 'Blida', price: 400 },
  { id: 'ship-constantine', wilaya: 'Constantine', price: 600 },
  { id: 'ship-annaba', wilaya: 'Annaba', price: 650 },
  { id: 'ship-tizi', wilaya: 'Tizi Ouzou', price: 450 },
  { id: 'ship-setif', wilaya: 'Sétif', price: 550 },
  { id: 'ship-batna', wilaya: 'Batna', price: 580 }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-sony-wh1000',
    name: 'WH-1000XM5 Wireless Headphones (Sony)',
    price: 54000,
    category_id: 'cat-electronics',
    stock: 12,
    featured: true,
    images: [
      'https://lh3.googleusercontent.com/aida/AP1WRLvsLk-sIn0jC8ArW_uQHesbMUacSZmxLmzA26KX_4RcxdMOmV6_gdz80jDG8wGJZ5Wis_5hLhr2Q14efbHXpldZ3Nw9olvujvlLQBHA0ER1w8brAMhnxLVrzQ1_Rl9XlaKHLJ_Ub6wuhgiG3ekFaGbZ6_E08NSBmDwU1TvMkMe2QJuS3zfwWjsfCPeYLFnJwrBUU6XGdKjEhUsHLpoS8OVOGcEh8orpSoY9vERCERN4wsP7CT4DaSzaS9LB',
      'https://lh3.googleusercontent.com/aida/AP1WRLsxS3fCsLDX2GZDicmCgCkKGPL1ICi3lbDtFnSBmKWW7EBPFyN38tev2WWrn7LTcP--IRbhi7iAWQMJTOWS6iSXW7XVqYObFpXByz8GuGK7LogoR0WXHDNQErrwrW8x49xlbplwn1kdlyDp3nc3y56cGgyIV0cn_cGC6SJDNS9l28mukRw5DFyjpmIcGtrSi_TISUPeT-WGFQTgZDs6kRFG5z-0RG5drwooaiRT4I8wKjBkNmiUhqxp5LIl',
      'https://lh3.googleusercontent.com/aida/AP1WRLvT-yKHS56ZVe8Q7iCx91sIntyWUl5bJEZDM3P6UYP600pPTKPDVMj7qhYbVUqtCP_ziuFKEIncImN-DVfdiclSOoI5keLnpsQ82LdnyUergnl60rQy-oGoBSCnBfQkCXOe4FpwJYhbZgPOfhcolZB9EhNPbtddMR_M7Yjd1fDqu1sJcadW2VpwLz9kCqIZOZMCmNJDhu4dPnx2MHR7OaZ_QHkmAgkDd7RKIctoqTz9BN73MpE_dK6VyNrN'
    ],
    description: 'Redefine your listening experience with industry-leading noise cancellation. The WH-1000XM5 headphones feature two processors controlling eight microphones, an Auto NC Optimizer for automatically optimizing noise canceling based on your wearing conditions and environment.'
  },
  {
    id: 'prod-tissot-watch',
    name: 'Classic Silver Heritage Watch (Tissot)',
    price: 89000,
    category_id: 'cat-accessories',
    stock: 5,
    featured: true,
    images: [
      'https://lh3.googleusercontent.com/aida/AP1WRLuJ0ZpKqKv06LrHERQVnUa0bqKD2XYZ3akRXcBBjLaaARIry0gHy4lzqY2njreJgtA3IZUYkR48sd_mzRgwefC2Y3wCvbadOVuM8Euul2SLjHUJXe5KcikOTJ5KOU27Q70i9oWUkbUUZMGDwOPsg8z-41xII_PtV3UAXt47vCRzwAaWNK0SX6VDicfrGwOVDJoDO19GHkP9a8aKGGNK2Hds47b9qF9XZm_hN7o7TwdLn3WBdyEBehPe7xeV'
    ],
    description: 'A luxurious minimalist wrist watch presented on a clean, light gray architectural background. The watch features a white face with silver markers and a tan leather strap. Quiet luxury and professional efficiency.'
  },
  {
    id: 'prod-nike-alphafly',
    name: 'Air Zoom Alphafly Next% 2 (Nike)',
    price: 32500,
    category_id: 'cat-sports',
    stock: 8,
    featured: true,
    images: [
      'https://lh3.googleusercontent.com/aida/AP1WRLufu3DpBCeMPMyVlFHaR2Chk7zFGUszVQo3MRx63c1ikCKUg8tgOIWVVBNzfGKD8qLNS0QUbT3-fusoanEo-KrtYk1HyuKFje_QMoDKDK6rBH94nbQm-hkhqByG0dmQtlFwcXItuIP_hONY837jh-URNLq4kLvNxxh5cMsABQ5M240cnhyRYbhrWjd4jmoxlf_IluaCrf3n7bnjOgeqPaRs-wDal2fQzskos9O00pb8-JoxTpF7JBp3QFo_'
    ],
    description: 'A pair of vibrant red professional athletic running shoes designed for high performance. Optimized energy return, premium mesh ventilation, and unmatched speed styling.'
  },
  {
    id: 'prod-rayban-aviator',
    name: 'Gold Aviator Classic (Ray-Ban)',
    price: 22000,
    category_id: 'cat-fashion',
    stock: 15,
    featured: true,
    images: [
      'https://lh3.googleusercontent.com/aida/AP1WRLtYNVHh6BSLaZ3R9pC_IIMhibK4o5-Q3bryJbjewuwK6qMhxMJaeJte5ws3SQIk2Lrv4MLyGJxip3a-rle7NOCja8YeUwpRt6k2zc2LMfQkIa9KAan9SX7ypgqLKZ_ieIbHVKxgHRCF4d9c9cVU4HRQuje06_13vcANkIwjXwzea1lVvfw64N0yqk6DRZfReCLDvZ37HLcNY4xEO4XMF8Rf5j7_EDS924sET4lbc4cVYHthK_cZ4iZaeBd9'
    ],
    description: 'Premium lifestyle sunglasses with gold frames and dark gradient lenses. Elevate your everyday aesthetics with timeless reliability and ultimate UV protection.'
  },
  {
    id: 'prod-dell-xps13',
    name: 'XPS 13 9315 Laptop (Dell)',
    price: 210000,
    category_id: 'cat-electronics',
    stock: 4,
    featured: false,
    images: [
      'https://lh3.googleusercontent.com/aida/AP1WRLtGmNtRyceQFMsmP0zU_RYTJC-HuX_id111Eh86txv68-dMymC3E-RzkHf_94QK3GinZZL1A3JfOvbP1mkPwTmRWdIOqBvliGmS14HZibRhdsNQUqMdGpn5psnd_doQjE5OwAhU8d6Lwc6IiTogxfSmbj4NxQAkao9HHOWnP1H5L6uKLWTeb7rlPuqQ61L1W0oGQHd-vb3PUlIOQyZ-FW3FJ2NM3h1GjupJmN1us9z0SH1H8iHJBFqJRnkd'
    ],
    description: 'Sleek, ultra-thin high-performance laptop. Ideal for professionals needing maximum lightweight productivity and beautiful color presentation.'
  },
  {
    id: 'prod-common-sneakers',
    name: 'Original Achilles Low White (Common Projects)',
    price: 45000,
    category_id: 'cat-fashion',
    stock: 9,
    featured: false,
    images: [
      'https://lh3.googleusercontent.com/aida/AP1WRLtWoxYLbWfMwe_MGzZYBZZ9YxDfG8OZWnosUxu6QVu2jqo-bUisHD2hJifNfQH97-NM4H9ZguDc9WbDMV5HFkx2ryrjNcNirdgLGNIziQH6WDgykfNKz831_FXbrZl8gvJ1gRKIyPz-CAP5qcW0n6egWMCMC9uGwOpG05v0xrZnpRc-uDJ9RcIkC4PdV-vcy2KFN3fZOnji9kDy8mkAz3rS5TSkJoWBk3_2NdlKZsLAeIdWdr8R3Phpgldk'
    ],
    description: 'Crafted in Italy from supple leather, these minimalist trainers showcase elegant, clean lines with simple series-number branding near the heel.'
  },
  {
    id: 'prod-ipad-pro',
    name: 'iPad Pro M2 11" (Apple)',
    price: 165000,
    category_id: 'cat-electronics',
    stock: 6,
    featured: true,
    images: [
      'https://lh3.googleusercontent.com/aida/AP1WRLtV6sZyFQkalM-aMXOB338eM9OrCkG-iuimGCtrgsNnqlHglnnyLQAml--o6p1C2WGGfDzYrVoOLvz0ZDp70UOo9rGR1KPHR3lJSo7tzQ0eRlBAI_G6hQKepS0yXLduxrJblwswxicfBXz6q6bDoYA_tFw5QLH373g4pLLzRzJ3QP3s0RZEzgzKtx7mdxnKKKgcYe-SpOY9foVFlj18Wt5IKv7Xz1NZg3ZK16s5bLKvma_qF_k7NIBzbUU'
    ],
    description: 'Unbelievable speed and graphics performance with the powerhouse M2 Apple Silicon. Complete premium ecosystem expansion on highly responsive Liquid Retina.'
  },
  {
    id: 'prod-bose-qc45',
    name: 'Bose QuietComfort 45',
    price: 48500,
    category_id: 'cat-electronics',
    stock: 14,
    featured: false,
    images: [
      'https://lh3.googleusercontent.com/aida/AP1WRLuTxiIewS3YZ8ErZhV26O4W1OJGKqzzzdQ4nDmG7-XgQNI0zTjNHsgSEl026iKZuCCkNvh8uhL_RdUpmiTSynvIW3LwN_AXmy_9T3iISsqBC9YXcNKvl2i3bboqgn1QWXfZoFfzzCsc4PZ2J66VG_nTtLkY-HCGs4N2QiXJj__le8jTulUvb3JCrHs8wSht5VX_gX4E9paqNIGP1eAkDO_NQu9Un88SgdawNQ1H_jS6wAbJGJCpNle4lJU-'
    ],
    description: 'High-fidelity over-ear headphones in deep black leather. Superb active noise reduction with unmatched voice pickup clarity and comfort.'
  }
];
