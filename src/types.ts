
export enum Goal {
  LOSE_WEIGHT = 'Lose Weight',
  BUILD_MUSCLE = 'Build Muscle',
  IMPROVE_ENDURANCE = 'Improve Endurance',
  MAINTAIN = 'Maintain Fitness'
}

export enum Level {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced',
  ELITE = 'Elite'
}

export enum Gender {
  MALE = 'Male',
  FEMALE = 'Female',
  OTHER = 'Other'
}

export interface UserData {
  name: string;
  age: number;
  gender: Gender;
  height: number; // cm
  weight: number; // kg
  goal: Goal;
  level: Level;
  location: 'Gym' | 'Home';
  dietary: string[];
  injuries: string;
}

export interface Exercise {
  name: string;
  sets: string;
  reps: string;
  rest: string;
  notes: string;
}

export interface WorkoutDay {
  day: string;
  focus: string;
  exercises: Exercise[];
}

export interface Meal {
  name: string;
  description: string;
  calories: number;
  protein: number; // grams
  carbs: number; // grams
  fats: number; // grams
}

export interface DietDay {
  day: string;
  meals: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
    snack: Meal;
  };
}

export interface FitnessPlan {
  workoutPlan: WorkoutDay[];
  dietPlan: DietDay[];
  motivation: string;
  tips: string[];
}
