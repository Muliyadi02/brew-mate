export type Role = "admin" | "client";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface BrewMethod {
  id: string;
  name: string;
  description: string;
  equipment: string[];
}

export interface Recipe {
  id: string;
  methodId: string;
  name: string;
  description: string;
  coffeeGram: number;
  waterMl: number;
  temperature: string;
  grindSize: string;
  brewTime: string;
  steps: string[];
}

export interface FlavorCategory {
  id: string;
  name: string;
  color: string;
  description: string;
  examples: string[];
}

export interface CuppingAttribute {
  id: string;
  name: string;
  description: string;
  tips: string;
  /** quality: skor 6–10 langkah 0,25. cups: 5 cangkir × 2 poin. */
  scale: "quality" | "cups";
}

export interface TastingNote {
  id: string;
  userId: string;
  userName: string;
  coffeeName: string;
  methodName: string;
  flavors: string[];
  rating: number;
  note: string;
  createdAt: string;
}

export interface Favorite {
  userId: string;
  recipeId: string;
}

export interface Db {
  users: User[];
  methods: BrewMethod[];
  recipes: Recipe[];
  flavors: FlavorCategory[];
  cupping: CuppingAttribute[];
  notes: TastingNote[];
  favorites: Favorite[];
}
