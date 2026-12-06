import { requestData } from "../../../services/api/dataClient";

// GET /community/referrals/me ->
//   { code, link, referred, successful, pending, pointsEarned, pointsPerReferral }
// successful = referred friends who verified their email (each earns pointsPerReferral).
export async function getMyReferrals() {
  const data = await requestData("/community/referrals/me");
  if (!data?.code) throw new Error("Your referral link is not available yet.");
  return data;
}

export function whatsappShareUrl(link) {
  const text = `Join me on CodeRise Academy: build real projects, join hackathons and grow your tech skills. Sign up with my link: ${link}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
