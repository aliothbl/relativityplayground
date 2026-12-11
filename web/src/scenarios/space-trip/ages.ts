/** Age buckets for the twin avatars (techspec § Component Overview). */
export type AgeBucket = "child" | "young" | "adult" | "senior";

export function ageBucket(age: number): AgeBucket {
  if (age < 13) return "child";
  if (age < 30) return "young";
  if (age < 60) return "adult";
  return "senior";
}
