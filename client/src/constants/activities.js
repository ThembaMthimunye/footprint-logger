// Each activity's co2 value is in kg CO₂ per unit.
// Sources: UK BEIS GHG Conversion Factors, Poore & Nemecek (2018)

export const ACTIVITIES = {
  transport: [
    { name: "Car travel (per km)", co2: 0.21 },
    { name: "Bus travel (per km)", co2: 0.089 },
    { name: "Train travel (per km)", co2: 0.041 },
    { name: "Domestic flight (per km)", co2: 0.255 },
    { name: "Cycling / Walking", co2: 0 },
  ],
  food: [
    { name: "Beef meal", co2: 7.0 },
    { name: "Chicken meal", co2: 1.8 },
    { name: "Fish meal", co2: 1.3 },
    { name: "Vegetarian meal", co2: 0.5 },
    { name: "Vegan meal", co2: 0.3 },
    { name: "Dairy (per serving)", co2: 0.8 },
  ],
  energy: [
    { name: "Electricity (per kWh)", co2: 0.42 },
    { name: "Natural gas heating (per hr)", co2: 2.0 },
    { name: "Hot shower (10 min)", co2: 0.5 },
    { name: "Laundry load", co2: 0.6 },
    { name: "Dishwasher cycle", co2: 0.4 },
  ],
};

export const CATEGORIES = Object.keys(ACTIVITIES);

export const CATEGORY_LABELS = {
  transport: " Transport",
  food: " Food",
  energy: " Energy",
};

// Default weekly reduction goals (kg CO₂)
export const DEFAULT_WEEKLY_GOALS = {
  transport: 20,
  food: 25,
  energy: 18,
};

// Community average weekly emissions (kg CO₂) — seed values
export const COMMUNITY_AVG = {
  transport: 29.4,
  food: 35.7,
  energy: 26.6,
};