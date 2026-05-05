// Common foods with carbohydrate content per 100g
// Source: Deutsche Gesellschaft für Ernährung / standard nutrition tables
const FOOD_DATABASE = [
  // Getreide & Beilagen
  { name: 'Reis (gekocht)', carbsPer100g: 28.2 },
  { name: 'Reis (roh)', carbsPer100g: 77.8 },
  { name: 'Nudeln (gekocht)', carbsPer100g: 26.0 },
  { name: 'Nudeln (roh)', carbsPer100g: 70.0 },
  { name: 'Kartoffeln (gekocht)', carbsPer100g: 14.8 },
  { name: 'Süßkartoffeln', carbsPer100g: 20.1 },
  { name: 'Haferflocken', carbsPer100g: 58.7 },
  { name: 'Couscous (gekocht)', carbsPer100g: 23.2 },
  { name: 'Quinoa (gekocht)', carbsPer100g: 21.3 },
  { name: 'Bulgur (gekocht)', carbsPer100g: 18.6 },

  // Brot & Backwaren
  { name: 'Weißbrot', carbsPer100g: 48.5 },
  { name: 'Vollkornbrot', carbsPer100g: 41.0 },
  { name: 'Toastbrot', carbsPer100g: 48.0 },
  { name: 'Brötchen', carbsPer100g: 52.0 },
  { name: 'Knäckebrot', carbsPer100g: 64.0 },
  { name: 'Croissant', carbsPer100g: 45.0 },
  { name: 'Brezel', carbsPer100g: 53.0 },

  // Obst
  { name: 'Apfel', carbsPer100g: 14.0 },
  { name: 'Banane', carbsPer100g: 22.8 },
  { name: 'Orange', carbsPer100g: 12.2 },
  { name: 'Weintrauben', carbsPer100g: 15.6 },
  { name: 'Erdbeeren', carbsPer100g: 5.5 },
  { name: 'Wassermelone', carbsPer100g: 8.3 },
  { name: 'Birne', carbsPer100g: 12.4 },
  { name: 'Mango', carbsPer100g: 12.5 },
  { name: 'Ananas', carbsPer100g: 12.4 },
  { name: 'Kiwi', carbsPer100g: 10.6 },
  { name: 'Pfirsich', carbsPer100g: 8.9 },
  { name: 'Kirschen', carbsPer100g: 13.3 },

  // Milchprodukte
  { name: 'Vollmilch', carbsPer100g: 4.7 },
  { name: 'Naturjoghurt', carbsPer100g: 4.1 },
  { name: 'Fruchtjoghurt', carbsPer100g: 14.0 },

  // Süßigkeiten & Snacks
  { name: 'Schokolade (Vollmilch)', carbsPer100g: 56.0 },
  { name: 'Schokolade (Zartbitter)', carbsPer100g: 46.0 },
  { name: 'Gummibärchen', carbsPer100g: 77.0 },
  { name: 'Kekse', carbsPer100g: 62.0 },
  { name: 'Müsliriegel', carbsPer100g: 65.0 },
  { name: 'Chips', carbsPer100g: 50.0 },
  { name: 'Popcorn', carbsPer100g: 58.1 },

  // Getränke
  { name: 'Orangensaft', carbsPer100g: 10.4 },
  { name: 'Apfelsaft', carbsPer100g: 11.3 },
  { name: 'Cola', carbsPer100g: 10.6 },
  { name: 'Limonade', carbsPer100g: 10.0 },

  // Hülsenfrüchte
  { name: 'Linsen (gekocht)', carbsPer100g: 16.6 },
  { name: 'Kichererbsen (gekocht)', carbsPer100g: 16.8 },
  { name: 'Bohnen (gekocht)', carbsPer100g: 12.0 },

  // Gemüse (mit nennenswerten KH)
  { name: 'Mais', carbsPer100g: 15.7 },
  { name: 'Erbsen', carbsPer100g: 11.3 },
  { name: 'Karotten', carbsPer100g: 6.8 },
  { name: 'Rote Bete', carbsPer100g: 8.4 },
]

export default FOOD_DATABASE
