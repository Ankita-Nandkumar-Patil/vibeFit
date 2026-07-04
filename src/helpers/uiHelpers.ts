export const getWardrobeMatch = (score?: number) => {
  if (score == null) return null;

  if (score >= 85) {
    return {
      label: "Excellent Match",
      color: "bg-emerald-500/90 text-white",
    };
  }

  if (score >= 65) {
    return {
      label: "Good Match",
      color: "bg-amber-500/90 text-white",
    };
  }

  if (score >= 30) {
    return {
      label: "Closest Match",
      color: "bg-white/90 text-[#1A1A1A]",
    };
  }

  return {
    label: "Closest Match",
    color: "bg-white/90 text-[#1A1A1A]",
  };
};