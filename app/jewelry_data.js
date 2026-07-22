export const jewelryVault = [
  {
    sku: "JWL-001",
    name: "Royal Emerald Choker Set",
    metal: "22k Yellow Gold",
    gemstone: "Emerald & Diamond",
    suited_face_shapes: ["Oval", "Heart", "Diamond"],
    occasion: "Bridal",
    weight_category: "Heavy",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400",
  },
  {
    sku: "JWL-002",
    name: "Minimalist Gold Hoops",
    metal: "18k Gold",
    gemstone: "None",
    suited_face_shapes: ["Round", "Square"],
    occasion: "Daily Wear",
    weight_category: "Light",
    image: "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=400",
  },
  {
    sku: "JWL-003",
    name: "Kundan Bridal Necklace",
    metal: "22k Gold",
    gemstone: "Kundan & Pearl",
    suited_face_shapes: ["Oval", "Round"],
    occasion: "Bridal",
    weight_category: "Heavy",
    image: "https://images.unsplash.com/photo-1590548784585-643d2b9f2925?w=400",
  },
  {
    sku: "JWL-004",
    name: "Diamond Stud Earrings",
    metal: "Platinum",
    gemstone: "Diamond",
    suited_face_shapes: ["Heart", "Square", "Diamond"],
    occasion: "Party",
    weight_category: "Light",
    image: "https://images.unsplash.com/photo-1599459183200-59c7687a0275?w=400",
  },
  {
    sku: "JWL-005",
    name: "Statement Polki Set",
    metal: "22k Gold",
    gemstone: "Polki & Ruby",
    suited_face_shapes: ["Oval", "Round", "Square"],
    occasion: "Party",
    weight_category: "Heavy",
    image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=400",
  },
  {
    sku: "JWL-006",
    name: "Delicate Pearl Pendant",
    metal: "18k White Gold",
    gemstone: "Pearl",
    suited_face_shapes: ["Heart", "Diamond", "Round"],
    occasion: "Daily Wear",
    weight_category: "Light",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400",
  },
];

export function getMatches(faceShape) {
  const matches = jewelryVault.filter((item) =>
    item.suited_face_shapes.includes(faceShape)
  );
  // Return top 3, or fill with other items if fewer than 3 match
  if (matches.length >= 3) return matches.slice(0, 3);
  const remaining = jewelryVault.filter((item) => !matches.includes(item));
  return [...matches, ...remaining].slice(0, 3);
}