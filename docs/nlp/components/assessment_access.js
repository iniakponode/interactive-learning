export function nlpAssessmentError(error) {
  if (error?.code === "functions/failed-precondition") return "Graded activities are locked while this course is public.";
  if (error?.code === "functions/permission-denied") return "Sign in with an account authorised for this course.";
  return "The assessment could not be reached. Check your connection and try again.";
}

export async function loadNlpAssessment(container, kind, topicId) {
  if (!container) return null;
  const status = document.createElement("p");
  status.className = "muted";
  status.setAttribute("role", "status");
  status.textContent = "Loading assessment…";
  container.replaceChildren(status);
  try {
    const data = await window.CSPortalAuth.assessmentMaterial(kind, topicId);
    return status.parentNode === container ? data : null;
  } catch (error) {
    if (status.parentNode === container) status.textContent = nlpAssessmentError(error);
    return null;
  }
}
