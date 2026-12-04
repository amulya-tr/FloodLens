// FloodLens - Smart Response Team Assignment

function getRequiredSkills(incident) {
  const text = [
    incident?.type,
    incident?.category,
    incident?.title,
    incident?.description,
    incident?.message,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    text.includes("medical") ||
    text.includes("injury") ||
    text.includes("injured") ||
    text.includes("health")
  ) {
    return ["Medical", "First Aid"];
  }

  if (
    text.includes("road") ||
    text.includes("blocked") ||
    text.includes("debris") ||
    text.includes("bridge")
  ) {
    return ["Road Clearing", "Debris Removal"];
  }

  if (
    text.includes("food") ||
    text.includes("supply") ||
    text.includes("water request") ||
    text.includes("ration")
  ) {
    return ["Emergency Supplies", "Food Distribution"];
  }

  if (
    text.includes("evacuation") ||
    text.includes("evacuate") ||
    text.includes("trapped")
  ) {
    return ["Evacuation", "Rescue"];
  }

  if (
    text.includes("flood") ||
    text.includes("water") ||
    text.includes("rescue") ||
    text.includes("house")
  ) {
    return ["Rescue", "Boat Rescue"];
  }

  // Default for unknown incidents
  return ["Rescue"];
}


// Find the best available team
export function recommendTeam(incident, teams) {
  if (!Array.isArray(teams) || teams.length === 0) {
    return null;
  }

  const requiredSkills = getRequiredSkills(incident);

  const availableTeams = teams.filter(
    (team) => team.status === "Available"
  );

  if (availableTeams.length === 0) {
    return null;
  }

  // Calculate matching score for every available team
  const scoredTeams = availableTeams.map((team) => {
    const skills = team.specialization || [];

    const score = skills.filter((skill) =>
      requiredSkills.includes(skill)
    ).length;

    return {
      ...team,
      matchingScore: score,
    };
  });

  // Select team with the highest matching score
  scoredTeams.sort(
    (a, b) => b.matchingScore - a.matchingScore
  );

  return scoredTeams[0];
}


// Get the skills required for an incident
export { getRequiredSkills };