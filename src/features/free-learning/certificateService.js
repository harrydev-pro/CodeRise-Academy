import { requestData } from "../../services/api/dataClient";

// Free-learning course certificates (backend: src/learning/certificateRoutes.js).
//   status: { trackId, courseTitle, totalTopics, completedTopics, totalProjects, approvedProjects,
//             levels: [{ id, title, totalTopics, completedTopics, completed }],
//             projects: [{ id, title, approved }], percentage, eligible }
//   certificate: { id, certificateNumber, trackId, courseTitle, learnerName, levels: [title],
//                  topicsCompleted, projectsApproved, issuedAt, verifyUrl, downloadPath } | null
const trackPath = (trackId) => `/learning/tracks/${encodeURIComponent(trackId)}/certificate`;

// -> { status, certificate }
export const getCertificateStatus = (trackId) => requestData(trackPath(trackId));

// Issues the certificate when the learner is eligible (safe to call twice). -> certificate
export const claimCertificate = (trackId) => requestData(trackPath(trackId), "certificate", { method: "POST", body: JSON.stringify({}) });

export const getMyCertificates = () => requestData("/learning/certificates", "certificates");

// -> { url, expiresAt }: a short-lived link to the printable page (open it in a new tab).
export const getCertificateDownload = (certificateId) => requestData(`/learning/certificates/${encodeURIComponent(certificateId)}/download`);

// Public, for course (CRA-FL-…) and Community (CR-CERT-…) certificate numbers. -> { valid, certificate }
//   course:    { type: "course", heading, certificateNumber, learnerName, courseTitle, levels, issuedAt }
//   community: { type: "community", heading, certificateNumber, learnerName, title, achievement, detail, issuedAt }
export const verifyCertificate = (number) => requestData(`/learning/certificates/verify/${encodeURIComponent(number)}`);
