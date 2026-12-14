// Sample reviews for local development only, shown while the reviews API is not deployed.
// They are clearly marked as samples on screen and never shown on the live site.
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

export function sampleAdminReviews() {
  return [
    { id: "sample-1", name: "Sample Student", role: "Frontend Development student", avatarUrl: null, rating: 5, featured: true, status: "approved", source: "student", username: "sample-student", createdAt: daysAgo(9), updatedAt: daysAgo(8),
      text: "Before CodeRise I only watched tutorials. Building real projects with a countdown pushed me to finish things, and now I have a portfolio I am proud to share." },
    { id: "sample-2", name: "Sample L.", role: "Product Design student", avatarUrl: null, rating: 4, featured: false, status: "approved", source: "admin", username: null, createdAt: daysAgo(6), updatedAt: daysAgo(6),
      text: "The team collaborations felt like a real job. Clear briefs, great feedback, and I learned so much from my teammates." },
    { id: "sample-3", name: "Sample Learner", role: "Data Analysis student", avatarUrl: null, rating: 5, featured: false, status: "pending", source: "student", username: "sample-learner", createdAt: daysAgo(1), updatedAt: daysAgo(1),
      text: "The quizzes after each topic helped me see what I had really understood. I can now clean data and build a dashboard on my own." },
  ];
}

export function samplePublicReviews() {
  const reviews = sampleAdminReviews().filter((review) => review.status === "approved");
  return { reviews, summary: { count: reviews.length, average: 4.5 }, sample: true };
}
