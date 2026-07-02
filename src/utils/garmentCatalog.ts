import type { Garment } from '../types'

export const garmentCatalog: Garment[] = [
  {
    id: 'classic-tshirt',
    name: 'Classic Cotton T-Shirt',
    category: 'top',
    imageUrl: '',
    description: 'Everyday cotton crew-neck t-shirt. Classic fit.',
    brand: 'FitVerse Basics',
    source: 'catalog',
    sizes: [
      { label: 'XS', chest: 86, waist: 71, hip: 86, shoulderWidth: 40, length: 66, sleeveLength: 20 },
      { label: 'S', chest: 91, waist: 76, hip: 91, shoulderWidth: 42, length: 68, sleeveLength: 21 },
      { label: 'M', chest: 97, waist: 81, hip: 97, shoulderWidth: 44, length: 71, sleeveLength: 22 },
      { label: 'L', chest: 102, waist: 86, hip: 102, shoulderWidth: 46, length: 73, sleeveLength: 23 },
      { label: 'XL', chest: 107, waist: 91, hip: 107, shoulderWidth: 48, length: 76, sleeveLength: 24 },
      { label: 'XXL', chest: 114, waist: 97, hip: 114, shoulderWidth: 50, length: 79, sleeveLength: 25 },
    ],
  },
  {
    id: 'slim-fit-shirt',
    name: 'Slim Fit Oxford Shirt',
    category: 'top',
    imageUrl: '',
    description: 'Slim-fit button-down Oxford shirt with collar.',
    brand: 'FitVerse Basics',
    source: 'catalog',
    sizes: [
      { label: 'S', chest: 89, waist: 74, hip: 89, shoulderWidth: 41, length: 70, sleeveLength: 23 },
      { label: 'M', chest: 94, waist: 79, hip: 94, shoulderWidth: 43, length: 72, sleeveLength: 24 },
      { label: 'L', chest: 99, waist: 84, hip: 99, shoulderWidth: 45, length: 74, sleeveLength: 25 },
      { label: 'XL', chest: 104, waist: 89, hip: 104, shoulderWidth: 47, length: 76, sleeveLength: 26 },
    ],
  },
  {
    id: 'slim-jeans',
    name: 'Slim Fit Jeans',
    category: 'bottom',
    imageUrl: '',
    description: 'Modern slim-fit jeans in dark wash. Stretch denim.',
    brand: 'FitVerse Basics',
    source: 'catalog',
    sizes: [
      { label: '28', chest: 0, waist: 71, hip: 86, shoulderWidth: 0, length: 0, inseam: 81 },
      { label: '30', chest: 0, waist: 76, hip: 91, shoulderWidth: 0, length: 0, inseam: 81 },
      { label: '32', chest: 0, waist: 81, hip: 97, shoulderWidth: 0, length: 0, inseam: 81 },
      { label: '34', chest: 0, waist: 86, hip: 102, shoulderWidth: 0, length: 0, inseam: 81 },
      { label: '36', chest: 0, waist: 91, hip: 107, shoulderWidth: 0, length: 0, inseam: 81 },
    ],
  },
  {
    id: 'relaxed-chinos',
    name: 'Relaxed Fit Chinos',
    category: 'bottom',
    imageUrl: '',
    description: 'Comfortable relaxed-fit chino pants. Straight leg.',
    brand: 'FitVerse Basics',
    source: 'catalog',
    sizes: [
      { label: 'S', chest: 0, waist: 76, hip: 94, shoulderWidth: 0, length: 0, inseam: 81 },
      { label: 'M', chest: 0, waist: 81, hip: 99, shoulderWidth: 0, length: 0, inseam: 81 },
      { label: 'L', chest: 0, waist: 86, hip: 104, shoulderWidth: 0, length: 0, inseam: 81 },
      { label: 'XL', chest: 0, waist: 91, hip: 109, shoulderWidth: 0, length: 0, inseam: 81 },
    ],
  },
  {
    id: 'casual-dress',
    name: 'Casual Midi Dress',
    category: 'dress',
    imageUrl: '',
    description: 'Flattering A-line midi dress with short sleeves. Floral print.',
    brand: 'FitVerse Basics',
    source: 'catalog',
    sizes: [
      { label: 'XS', chest: 82, waist: 66, hip: 89, shoulderWidth: 37, length: 102 },
      { label: 'S', chest: 87, waist: 71, hip: 94, shoulderWidth: 38, length: 104 },
      { label: 'M', chest: 92, waist: 76, hip: 99, shoulderWidth: 40, length: 106 },
      { label: 'L', chest: 98, waist: 81, hip: 104, shoulderWidth: 42, length: 108 },
      { label: 'XL', chest: 104, waist: 86, hip: 109, shoulderWidth: 44, length: 110 },
    ],
  },
  {
    id: 'bomber-jacket',
    name: 'Classic Bomber Jacket',
    category: 'outerwear',
    imageUrl: '',
    description: 'Timeless bomber jacket with ribbed cuffs and hem.',
    brand: 'FitVerse Basics',
    source: 'catalog',
    sizes: [
      { label: 'S', chest: 97, waist: 86, hip: 94, shoulderWidth: 43, length: 66, sleeveLength: 23 },
      { label: 'M', chest: 102, waist: 91, hip: 99, shoulderWidth: 45, length: 68, sleeveLength: 24 },
      { label: 'L', chest: 107, waist: 96, hip: 104, shoulderWidth: 47, length: 70, sleeveLength: 25 },
      { label: 'XL', chest: 112, waist: 101, hip: 109, shoulderWidth: 49, length: 72, sleeveLength: 26 },
    ],
  },
  {
    id: 'hoodie',
    name: 'Pullover Hoodie',
    category: 'top',
    imageUrl: '',
    description: 'Comfortable fleece pullover hoodie with drawstrings.',
    brand: 'FitVerse Basics',
    source: 'catalog',
    sizes: [
      { label: 'S', chest: 97, waist: 84, hip: 94, shoulderWidth: 44, length: 69, sleeveLength: 22 },
      { label: 'M', chest: 102, waist: 89, hip: 99, shoulderWidth: 46, length: 71, sleeveLength: 23 },
      { label: 'L', chest: 107, waist: 94, hip: 104, shoulderWidth: 48, length: 73, sleeveLength: 24 },
      { label: 'XL', chest: 112, waist: 99, hip: 109, shoulderWidth: 50, length: 75, sleeveLength: 25 },
    ],
  },
  {
    id: 'tailored-trousers',
    name: 'Tailored Trousers',
    category: 'bottom',
    imageUrl: '',
    description: 'Sharp tailored trousers for work or formal occasions.',
    brand: 'FitVerse Basics',
    source: 'catalog',
    sizes: [
      { label: 'S', chest: 0, waist: 74, hip: 91, shoulderWidth: 0, length: 0, inseam: 79 },
      { label: 'M', chest: 0, waist: 79, hip: 96, shoulderWidth: 0, length: 0, inseam: 79 },
      { label: 'L', chest: 0, waist: 84, hip: 101, shoulderWidth: 0, length: 0, inseam: 79 },
      { label: 'XL', chest: 0, waist: 89, hip: 106, shoulderWidth: 0, length: 0, inseam: 79 },
    ],
  },
]

export function getGarmentById(id: string): Garment | undefined {
  return garmentCatalog.find(g => g.id === id)
}

export function getGarmentsByCategory(category: string): Garment[] {
  return garmentCatalog.filter(g => g.category === category)
}
